import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CircleAlert, PenLine, Send, Trash2 } from 'lucide-react'
import WorkHeader from '../../../components/layout/WorkHeader.jsx'
import Button from '../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx'
import ExitButton from '../../../components/ui/ExitButton.jsx'
import FieldLabel from '../../../components/ui/FieldLabel.jsx'
import MarkdownEditor from '../../../components/ui/MarkdownEditor.jsx'
import NoticeBox from '../../../components/ui/NoticeBox.jsx'
import { PATH, practiceResultPath } from '../../../constants/paths.js'
import { usePracticeProblem, useSubmitPracticeAnswer } from '../../../hooks/usePractice.js'
import useAuthStore from '../../../stores/authStore.js'
import {
  currentMemberId,
  memberIdFromToken,
  newDraftRev,
  readDraft,
  removeDraft,
  saveDraft,
} from '../../../utils/practiceDraft.js'
import ProblemView from './components/ProblemView.jsx'
import { EmptyView, ErrorView, LoadingView } from './components/StatusView.jsx'
import { formatNumber, getErrorMessage } from './utils/practiceFormat.js'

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
// 헤더 없는 전체 화면이다. 위에 WorkHeader(제목, 나가기)를 두고, 넓은 화면에서는 화면 높이를 꽉 채워 왼쪽에 문제, 오른쪽에 답안 입력칸을 둔다
// 문제나 답안이 길면 각 카드 안에서만 스크롤한다
// 좁은 화면에서는 [문제]와 [답안] 탭으로 번갈아 본다
// [제출하기]를 누르면 확인 창을 띄운 뒤 제출한다
// 같은 주소로 다시 풀기도 한다
export default function PracticeSolvePage() {
  const { practiceProblemId } = useParams()
  const navigate = useNavigate()
  const problem = usePracticeProblem(practiceProblemId)
  // 풀이 화면이 열려 있으면 나가기 동작을 여기에 등록한다. 쓰던 답안이 있으면 묻고 나가야 해서다
  const exitRef = useRef(null)
  const exit = () => (exitRef.current ? exitRef.current() : navigate(PATH.PRACTICE))

  return (
    <div className="flex min-h-screen flex-col bg-canvas font-sans text-[14px] text-ink lg:h-screen lg:min-h-140">
      <WorkHeader title="AI 연습 문제 풀이">
        <ExitButton onClick={exit} />
      </WorkHeader>

      <div className="flex flex-1 flex-col px-[clamp(1rem,3vw,2.5rem)] pt-2 pb-6 lg:min-h-0">
        {problem.isPending ? (
          <LoadingView text="문제를 불러오는 중이에요" />
        ) : problem.isError ? (
          <ErrorView error={problem.error} messages={PROBLEM_ERROR_MESSAGES} onRetry={() => problem.refetch()}>
            <Button as={Link} to={PATH.PRACTICE} variant="outline">
              새 문제 풀기
            </Button>
          </ErrorView>
        ) : (
          // 문제가 바뀌면(key) 답안 입력 상태를 새로 만든다
          <SolveForm key={practiceProblemId} problem={problem.data} exitRef={exitRef} />
        )}
      </div>
    </div>
  )
}

// 좁은 화면의 탭
const SOLVE_TABS = [
  { value: 'problem', label: '문제' },
  { value: 'answer', label: '답안' },
]

// 문제 + 답안 입력 + 제출
function SolveForm({ problem, exitRef }) {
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
  // 쓰던 답안이 있는 채로 나가려 할 때 띄우는 확인 창
  const [leaving, setLeaving] = useState(false)
  // 쓰던 답안을 지울지 묻는 확인 창
  const [removing, setRemoving] = useState(false)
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

  // 나가기. 쓰던 답안이 있으면 먼저 묻는다
  useEffect(() => {
    exitRef.current = () => (isBlank || isOwnerChanged ? navigate(PATH.PRACTICE) : setLeaving(true))
    return () => {
      exitRef.current = null
    }
  }, [exitRef, isBlank, isOwnerChanged, navigate])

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

  // 쓰던 답안을 지우고 시작 화면으로 간다. 풀던 문제 목록에서도 빠진다
  const handleRemove = () => {
    removeDraft(draftOwnerId, practiceProblemId)
    navigate(PATH.PRACTICE)
  }

  // 화면을 연 뒤 계정이 바뀌었으면, 앞 계정의 답안을 보여 주지도 내지도 않는다
  if (isOwnerChanged) {
    return (
      <EmptyView
        title="로그인한 계정이 바뀌었어요"
        description="이 답안은 이전 계정에서 쓰던 것이라 보여 주지 않아요. 지금 계정으로 다시 시작해 주세요."
      >
        <Button as={Link} to={PATH.PRACTICE}>
          새 문제 풀기
        </Button>
      </EmptyView>
    )
  }

  return (
    <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:gap-6">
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

      {/* 문제 카드. 넓은 화면에서는 카드 안에서만 스크롤하고, 더 있는 것을 알도록 스크롤 막대를 늘 보여 준다 */}
      <section
        aria-label="문제"
        className={`min-w-0 flex-col rounded-[26px] border border-line bg-surface p-3 lg:flex lg:min-h-0 ${tab === 'problem' ? 'flex' : 'hidden'}`}
      >
        <div className="rounded-[20px] bg-canvas p-5.5 scrollbar-card lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:[scrollbar-gutter:stable]">
          <ProblemView problem={problem} />
        </div>
      </section>

      {/* 답안 카드 */}
      <section
        aria-label="답안 작성"
        className={`min-w-0 flex-col rounded-[26px] border border-line bg-surface p-3 lg:flex lg:min-h-0 ${tab === 'answer' ? 'flex' : 'hidden'}`}
      >
        <div className="flex flex-1 flex-col rounded-[20px] bg-canvas p-5.5 lg:min-h-0">
          <FieldLabel id="practice-answer" title="내 답안" />
          <MarkdownEditor
            id="practice-answer"
            value={content}
            onChange={handleChange}
            placeholder="문제 상황과 요구사항에 맞춰 풀이를 적어 주세요."
            className="h-[70vh] bg-surface lg:h-auto lg:min-h-0 lg:flex-1"
            empty={{ icon: PenLine, text: '평가 기준을 보고\n풀이를 작성해 보세요.' }}
            corner={
              <span
                aria-live="polite"
                className={`text-[12.5px] tabular-nums ${isTooLong ? 'font-bold text-error' : 'text-muted'}`}
              >
                <b className={`font-bold ${isTooLong ? '' : 'text-ink'}`}>{formatNumber(content.length)}</b>
                {maxAnswerLength != null && ` / ${formatNumber(maxAnswerLength)}자`}
              </span>
            }
          />

          {isTooLong && (
            <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
              최대 {formatNumber(maxAnswerLength)}자까지 낼 수 있어요. {formatNumber(content.length - maxAnswerLength)}
              자를 줄여 주세요.
            </NoticeBox>
          )}

          {submit.isError && !confirming && (
            <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
              {getErrorMessage(submit.error, SUBMIT_ERROR_MESSAGES)}
            </NoticeBox>
          )}

          <div className="mt-4 flex flex-none flex-wrap items-center justify-between gap-3">
            {isSaved ? (
              <p className="text-[12.5px] break-keep text-muted">
                쓰던 답안은 이 브라우저에 저장돼요. 로그아웃하면 지워져요.
              </p>
            ) : (
              <p role="alert" className="text-[12.5px] break-keep text-error">
                답안을 저장하지 못했어요. 창을 닫기 전에 따로 복사해 두세요.
              </p>
            )}
            <div className="ml-auto flex gap-2.5">
              <Button
                variant="outline"
                disabled={submit.isPending}
                onClick={() => setRemoving(true)}
                size="lg"
                className="flex items-center justify-center gap-1.5"
              >
                <Trash2 aria-hidden="true" size={16} />
                답안 지우기
              </Button>
              <Button
                disabled={!canSubmit}
                onClick={() => setConfirming(true)}
                size="lg"
                className="flex items-center justify-center gap-1.5"
              >
                <Send aria-hidden="true" size={16} />
                제출하기
              </Button>
            </div>
          </div>
        </div>
      </section>

      {leaving && (
        <ConfirmDialog
          id="practice-leave-dialog"
          title={isSaved ? '작성한 답안이 있어요' : '답안을 저장하지 못했어요'}
          // 저장하지 못했으면 나가면 답안이 사라질 수 있다고 알린다
          description={
            isSaved
              ? '쓴 답안은 자동으로 임시 저장됐어요.\n같은 문제를 다시 열면 이어서 작성할 수 있어요.'
              : '지금 나가면 쓴 답안이 사라질 수 있어요.\n필요하면 따로 복사해 둔 뒤 나가 주세요.'
          }
          onCancel={() => setLeaving(false)}
        >
          <Button onClick={() => navigate(PATH.PRACTICE)}>나가기</Button>
          <Button variant="text" onClick={() => setLeaving(false)}>
            계속 작성하기
          </Button>
        </ConfirmDialog>
      )}

      {removing && (
        <ConfirmDialog
          id="practice-remove-dialog"
          title="작성하던 풀이를 지울까요?"
          description={'지우고 나면 되돌릴 수 없어요.\n이 문제는 풀던 문제 목록에서도 사라져요.'}
          onCancel={() => setRemoving(false)}
        >
          <Button variant="danger" onClick={handleRemove}>
            지우기
          </Button>
          <Button variant="text" onClick={() => setRemoving(false)}>
            그대로 두기
          </Button>
        </ConfirmDialog>
      )}

      {confirming && (
        <ConfirmDialog
          id="practice-submit-dialog"
          title="답안을 제출할까요?"
          description={'제출한 답안은 고칠 수 없어요.\nAI 채점은 조금 걸리니 결과 화면에서 기다려 주세요.'}
          onCancel={() => !submit.isPending && setConfirming(false)}
        >
          <Button onClick={handleSubmit} disabled={submit.isPending}>
            {submit.isPending ? '제출하는 중...' : '제출하기'}
          </Button>
          <Button variant="outline" onClick={() => setConfirming(false)} disabled={submit.isPending}>
            계속 쓰기
          </Button>
        </ConfirmDialog>
      )}
    </div>
  )
}
