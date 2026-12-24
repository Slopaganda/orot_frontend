import { useEffect, useEffectEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, PenLine, Send } from 'lucide-react'
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx'
import MarkdownEditor from '../../../components/ui/MarkdownEditor.jsx'
import { PATH, practiceResultPath } from '../../../constants/paths.js'
import { usePracticeProblem, useSubmitPracticeAnswer } from '../../../hooks/usePractice.js'
import useAuthStore from '../../../stores/authStore.js'
import { currentMemberId, memberIdFromToken, newDraftRev, readDraft, saveDraft } from '../../../utils/practiceDraft.js'
import PracticeLayout from './components/PracticeLayout.jsx'
import ProblemView from './components/ProblemView.jsx'
import { EmptyView, ErrorView, LoadingView } from './components/StatusView.jsx'
import { formatNumber, getErrorMessage } from './utils/practiceFormat.js'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './utils/practiceStyle.js'

// 문제를 열지 못했을 때 이 화면에서만 쓰는 문구
const PROBLEM_ERROR_MESSAGES = {
  PRACTICE_PROBLEM_NOT_FOUND: '문제를 찾을 수 없어요. 내려갔거나 주소가 잘못됐을 수 있어요.',
}

// 제출하지 못했을 때 이 화면에서만 쓰는 문구
const SUBMIT_ERROR_MESSAGES = {
  PRACTICE_ANSWER_TOO_LONG: '답안이 최대 글자 수를 넘었어요. 줄여서 다시 제출해 주세요.',
  PRACTICE_PROBLEM_NOT_FOUND: '이 문제는 지금 풀 수 없어요. 다른 문제를 받아 주세요.',
}

// 연습 문제 풀이 화면 (/practice/problems/:practiceProblemId)
// 넓은 화면에서는 페이지를 화면 높이에 맞추고 왼쪽에 문제, 오른쪽에 답안 입력칸을 둔다. 문제가 길면 왼쪽 칸 안에서만 스크롤한다
// 좁은 화면에서는 [문제]와 [답안] 탭으로 번갈아 본다
// [제출하기]를 누르면 확인 창을 띄운 뒤 제출한다
// 같은 주소로 다시 풀기도 한다
export default function PracticeSolvePage() {
  const { practiceProblemId } = useParams()
  const problem = usePracticeProblem(practiceProblemId)

  return (
    <PracticeLayout fit>
      {problem.isPending ? (
        <LoadingView text="문제를 불러오는 중이에요" />
      ) : problem.isError ? (
        <ErrorView error={problem.error} messages={PROBLEM_ERROR_MESSAGES} onRetry={() => problem.refetch()}>
          <Link to={PATH.PRACTICE} className={SECONDARY_BUTTON}>
            새 문제 풀기
          </Link>
        </ErrorView>
      ) : (
        // 문제가 바뀌면(key) 답안 입력 상태를 새로 만든다
        <SolveForm key={practiceProblemId} problem={problem.data} />
      )}
    </PracticeLayout>
  )
}

// 좁은 화면의 탭
const SOLVE_TABS = [
  { value: 'problem', label: '문제' },
  { value: 'answer', label: '답안' },
]

// 문제 + 답안 입력 + 제출
function SolveForm({ problem }) {
  const navigate = useNavigate()
  const submit = useSubmitPracticeAnswer()
  const { practiceProblemId, maxAnswerLength } = problem

  // 이 화면을 연 회원. 열어 둔 사이 다른 회원으로 바뀌어도 초안은 이 회원 것으로만 다룬다
  const [draftOwnerId] = useState(currentMemberId)
  // 열 때 꺼낸 초안 { rev, content }
  const [restored] = useState(() => readDraft(draftOwnerId, practiceProblemId))
  const [content, setContent] = useState(restored.content)
  // 초안의 번호. 보관할 때마다 같이 적어, 늦게 끝난 제출이 다른 화면에서 새로 쓴 초안을 지우지 않게 한다
  // 꺼낸 초안을 그대로 두면 그 번호를 이어 쓰고(제출이 끝나면 지워진다), 한 글자라도 고치면 새 번호로 바꾼다
  const [draftRev, setDraftRev] = useState(() => restored.rev ?? newDraftRev())
  // 지금 답안이 이 브라우저에 보관됐는지. 못 했으면 아래에 알린다
  const [isSaved, setIsSaved] = useState(true)
  const [confirming, setConfirming] = useState(false)
  // 좁은 화면에서 보고 있는 탭. 넓은 화면에서는 문제와 답안을 함께 보여서 쓰지 않는다
  const [tab, setTab] = useState('problem')

  // 지금 로그인한 회원. 다른 탭에서 다른 계정으로 로그인하면 이 탭의 토큰도 그 계정으로 바뀔 수 있다
  const memberId = useAuthStore((state) => memberIdFromToken(state.accessToken))
  // 화면을 열 때 회원을 몰랐다면(토큰 없음) 비교하지 않는다. 그때는 초안도 보관하지 않는다
  const isOwnerChanged = draftOwnerId !== null && memberId !== draftOwnerId

  // 화면을 열면 받은 문제를 보관해, 아직 쓰지 않았어도 연습 문제 화면에서 돌아올 수 있게 한다
  const saveOnOpen = useEffectEvent(() => saveDraft(draftOwnerId, problem, content, draftRev))
  useEffect(() => {
    saveOnOpen()
  }, [])

  const isBlank = content.trim() === ''
  const isTooLong = maxAnswerLength != null && content.length > maxAnswerLength
  const canSubmit = !isBlank && !isTooLong && !submit.isPending

  const handleChange = (value) => {
    // 제출을 보내는 중에는 답안을 고치지 못하게 한다 (확인 창을 Esc로 닫아도 입력칸이 바뀌지 않게)
    if (submit.isPending) return
    setContent(value)
    // 꺼낸 초안을 처음 고치는 순간, 이제부터는 이 화면의 새 작업이다
    const rev = draftRev === restored.rev ? newDraftRev() : draftRev
    setDraftRev(rev)
    // 쓰는 대로 보관해 둔다 (탭을 닫아도 남는다)
    setIsSaved(saveDraft(draftOwnerId, problem, value, rev))
    if (submit.isError) submit.reset()
  }

  const handleSubmit = () => {
    // 확인 창을 누르는 순간 계정이 바뀌었을 수도 있어서, 보내기 직전에 한 번 더 확인한다
    if (draftOwnerId !== null && currentMemberId() !== draftOwnerId) return

    submit.mutate(
      { practiceProblemId, content, draftOwnerId, draftRev },
      {
        // 보관한 답안 지우기는 useSubmitPracticeAnswer가 한다. 여기서는 결과 화면으로만 간다
        onSuccess: ({ practiceSubmissionId }) => {
          // 응답을 기다리는 사이 다른 계정으로 바뀌었으면, 그 계정을 앞 계정의 결과 화면으로 보내지 않는다
          if (draftOwnerId !== null && currentMemberId() !== draftOwnerId) return
          navigate(practiceResultPath(practiceSubmissionId), { replace: true })
        },
        onSettled: () => setConfirming(false),
      },
    )
  }

  // 화면을 연 뒤 계정이 바뀌었으면, 앞 계정의 답안을 보여 주지도 내지도 않는다
  if (isOwnerChanged) {
    return (
      <EmptyView
        title="로그인한 계정이 바뀌었어요"
        description="이 답안은 이전 계정에서 쓰던 것이라 보여 주지 않아요. 지금 계정으로 다시 시작해 주세요."
      >
        <Link to={PATH.PRACTICE} className={PRIMARY_BUTTON}>
          새 문제 풀기
        </Link>
      </EmptyView>
    )
  }

  return (
    <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:gap-10">
      {/* 좁은 화면에서는 공통 헤더 메뉴가 숨겨져서, 다른 문제를 고르러 돌아갈 길을 따로 둔다 */}
      <Link to={PATH.PRACTICE} className="inline-flex items-center gap-0.5 self-start text-[13px] font-semibold text-muted hover:text-ink lg:hidden">
        <ChevronLeft aria-hidden="true" size={16} />
        연습 문제로 돌아가기
      </Link>

      {/* 좁은 화면에서만 보이는 탭. 숨긴 쪽도 화면에서 빼지 않아서 쓰던 답안이 그대로 남는다 */}
      <div role="tablist" aria-label="문제와 답안" className="flex rounded-full bg-ink/7 p-1 lg:hidden">
        {SOLVE_TABS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={`min-h-10 flex-1 rounded-full text-[14px] font-bold ${
              tab === value ? 'bg-surface text-ink shadow-sm' : 'text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 넓은 화면에서는 문제 칸만 안에서 스크롤한다 */}
      <div className={`min-w-0 lg:block lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-3 ${tab === 'problem' ? '' : 'hidden'}`}>
        <ProblemView problem={problem} />
      </div>

      <section
        aria-label="답안 작성"
        className={`min-w-0 flex-col lg:flex lg:min-h-0 ${tab === 'answer' ? 'flex' : 'hidden'}`}
      >
        <MarkdownEditor
          id="practice-answer"
          value={content}
          onChange={handleChange}
          placeholder="문제 상황과 요구사항에 맞춰 풀이를 적어 주세요."
          className="h-[70vh] bg-surface lg:h-auto lg:min-h-0 lg:flex-1"
          empty={{ icon: PenLine, text: '평가 기준을 보고\n풀이를 적어 보세요.' }}
          // 좁은 화면에서는 도구 버튼과 겹치지 않게 이름을 숨긴다. 위쪽 [답안] 탭이 이름을 대신한다
          lead={
            <label htmlFor="practice-answer" className="text-[13.5px] font-bold max-sm:sr-only">
              내 답안
            </label>
          }
          corner={
            <span aria-live="polite" className={`text-[12.5px] font-semibold ${isTooLong ? 'text-error' : 'text-muted'}`}>
              {formatNumber(content.length)}
              {maxAnswerLength != null && ` / ${formatNumber(maxAnswerLength)}자`}
            </span>
          }
        />

        {isTooLong && (
          <p role="alert" className="mt-2 text-[13px] text-error">
            최대 {formatNumber(maxAnswerLength)}자까지 낼 수 있어요. {formatNumber(content.length - maxAnswerLength)}자를
            줄여 주세요.
          </p>
        )}

        {submit.isError && !confirming && (
          <p role="alert" className="mt-2 text-[13px] text-error">
            {getErrorMessage(submit.error, SUBMIT_ERROR_MESSAGES)}
          </p>
        )}

        <div className="mt-4 flex flex-none flex-wrap items-center justify-between gap-3">
          {isSaved ? (
            <p className="text-[12.5px] break-keep text-muted">쓰던 답안은 이 브라우저에 저장돼요. 로그아웃하면 지워져요.</p>
          ) : (
            <p role="alert" className="text-[12.5px] break-keep text-error">
              답안을 저장하지 못했어요. 창을 닫기 전에 따로 복사해 두세요.
            </p>
          )}
          <button type="button" disabled={!canSubmit} onClick={() => setConfirming(true)} className={PRIMARY_BUTTON}>
            <Send aria-hidden="true" size={16} />
            제출하기
          </button>
        </div>
      </section>

      {confirming && (
        <ConfirmDialog
          id="practice-submit-dialog"
          title="답안을 제출할까요?"
          description="제출한 답안은 고칠 수 없어요. AI 채점은 조금 걸리니 결과 화면에서 기다려 주세요."
          onCancel={() => !submit.isPending && setConfirming(false)}
        >
          <button type="button" onClick={handleSubmit} disabled={submit.isPending} className={PRIMARY_BUTTON}>
            {submit.isPending ? '제출하는 중...' : '제출하기'}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={submit.isPending}
            className={SECONDARY_BUTTON}
          >
            계속 쓰기
          </button>
        </ConfirmDialog>
      )}
    </div>
  )
}
