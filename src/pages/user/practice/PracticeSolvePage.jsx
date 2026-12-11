import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PenLine, Send } from 'lucide-react'
import ConfirmDialog from '../../../components/ui/ConfirmDialog.jsx'
import EditorFrame from '../../../components/ui/EditorFrame.jsx'
import { usePracticeProblem, useSubmitPracticeAnswer } from '../../../hooks/usePractice.js'
import PracticeLayout from './components/PracticeLayout.jsx'
import ProblemView from './components/ProblemView.jsx'
import { ErrorView, LoadingView } from './components/StatusView.jsx'
import { formatNumber, getErrorMessage, isLoginError } from './utils/practiceFormat.js'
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

// 쓰던 답안을 잠깐 보관하는 곳. 새로고침하거나 다른 화면에 다녀와도 이 탭 안에서는 남는다. 제출하면 지운다
const draftKey = (practiceProblemId) => `orot.practice.draft.${practiceProblemId}`

// 연습 문제 풀이 화면 (/practice/problems/:practiceProblemId)
// 왼쪽에 문제, 오른쪽에 답안 입력칸을 두고 [제출하기]를 누르면 확인 창을 띄운 뒤 제출한다
// 같은 주소로 다시 풀기도 한다
export default function PracticeSolvePage() {
  const { practiceProblemId } = useParams()
  const problem = usePracticeProblem(practiceProblemId)

  return (
    <PracticeLayout>
      {problem.isPending ? (
        <LoadingView text="문제를 불러오는 중이에요" />
      ) : problem.isError ? (
        <ErrorView error={problem.error} messages={PROBLEM_ERROR_MESSAGES} onRetry={() => problem.refetch()}>
          <Link to="/practice" className={SECONDARY_BUTTON}>
            새 문제 받기
          </Link>
        </ErrorView>
      ) : (
        // 문제가 바뀌면(key) 답안 입력 상태를 새로 만든다
        <SolveForm key={practiceProblemId} problem={problem.data} />
      )}
    </PracticeLayout>
  )
}

// 문제 + 답안 입력 + 제출
function SolveForm({ problem }) {
  const navigate = useNavigate()
  const submit = useSubmitPracticeAnswer()
  const { practiceProblemId, maxAnswerLength } = problem

  const [content, setContent] = useState(() => sessionStorage.getItem(draftKey(practiceProblemId)) ?? '')
  const [confirming, setConfirming] = useState(false)

  // 쓰는 대로 보관해 둔다
  useEffect(() => {
    if (content) sessionStorage.setItem(draftKey(practiceProblemId), content)
    else sessionStorage.removeItem(draftKey(practiceProblemId))
  }, [content, practiceProblemId])

  const isBlank = content.trim() === ''
  const isTooLong = maxAnswerLength != null && content.length > maxAnswerLength
  const canSubmit = !isBlank && !isTooLong && !submit.isPending

  const handleChange = (value) => {
    setContent(value)
    if (submit.isError) submit.reset()
  }

  const handleSubmit = () => {
    submit.mutate(
      { practiceProblemId, content },
      {
        onSuccess: ({ practiceSubmissionId }) => {
          sessionStorage.removeItem(draftKey(practiceProblemId))
          navigate(`/practice/submissions/${practiceSubmissionId}`, { replace: true })
        },
        onSettled: () => setConfirming(false),
      },
    )
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <div className="min-w-0">
        <ProblemView problem={problem} />
      </div>

      <section aria-label="답안 작성" className="min-w-0 lg:sticky lg:top-6">
        <EditorFrame
          id="practice-answer"
          value={content}
          onChange={handleChange}
          placeholder="문제 상황과 요구사항에 맞춰 풀이를 적어 주세요."
          className="h-[min(560px,70vh)] bg-surface"
          empty={{ icon: PenLine, text: '평가 기준을 보고\n풀이를 적어 보세요.' }}
          toolbar={
            <>
              <label htmlFor="practice-answer" className="text-[13.5px] font-bold">
                내 답안
              </label>
              <span aria-live="polite" className={`text-[12.5px] font-semibold ${isTooLong ? 'text-error' : 'text-muted'}`}>
                {formatNumber(content.length)}
                {maxAnswerLength != null && ` / ${formatNumber(maxAnswerLength)}자`}
              </span>
            </>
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
            {isLoginError(submit.error) && ' 쓰던 답안은 이 탭에 남아 있어요.'}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-[12.5px] text-muted">쓰던 답안은 이 탭을 닫기 전까지 남아 있어요.</p>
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
