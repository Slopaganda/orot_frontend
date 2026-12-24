import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, LoaderCircle, RotateCcw, Sparkles } from 'lucide-react'
import { PATH, practiceProblemPath } from '../../../constants/paths.js'
import { SUBMISSION_STATUS } from '../../../constants/practice.js'
import {
  usePracticeEvaluation,
  usePracticeSubmission,
  useRegradePracticeSubmission,
} from '../../../hooks/usePractice.js'
import Button from '../../../components/ui/Button.jsx'
import EvaluationView from './components/EvaluationView.jsx'
import duckPoster from '../../../assets/user-home/duck-poster.webp'
import PracticeLayout from './components/PracticeLayout.jsx'
import ProblemView from './components/ProblemView.jsx'
import RewardNotice from './components/RewardNotice.jsx'
import { ErrorView, LoadingView } from './components/StatusView.jsx'
import { formatDateTime, getErrorMessage } from './utils/practiceFormat.js'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './utils/practiceStyle.js'

// 풀이를 찾지 못했을 때 이 화면에서만 쓰는 문구
const SUBMISSION_ERROR_MESSAGES = {
  PRACTICE_SUBMISSION_NOT_FOUND: '풀이를 찾을 수 없어요. 내 풀이가 아니거나 주소가 잘못됐을 수 있어요.',
}

// 다시 채점하지 못했을 때 이 화면에서만 쓰는 문구
const REGRADE_ERROR_MESSAGES = {
  PRACTICE_REGRADE_NOT_ALLOWED: '이미 다시 채점하고 있거나 채점이 끝난 풀이예요. 화면을 새로고침해 주세요.',
}

// 채점은 보통 1분 안에 끝난다. 이 시간보다 오래 걸리면 안내 문구를 바꾼다
const SLOW_NOTICE_MS = 60_000

// 연습 풀이 결과 화면 (/practice/submissions/:practiceSubmissionId)
// 채점 중이면 기다림 화면을 보여 주며 결과를 계속 확인하고, 끝나면 점수와 항목별 결과를 보여 준다
// 채점에 실패하면 '평가 오류'로 안내하고 다시 채점할 수 있게 한다
export default function PracticeResultPage() {
  const { practiceSubmissionId } = useParams()
  const submission = usePracticeSubmission(practiceSubmissionId)
  const evaluation = usePracticeEvaluation(practiceSubmissionId)

  if (submission.isPending) {
    return (
      <PracticeLayout>
        <LoadingView text="풀이를 불러오는 중이에요" />
      </PracticeLayout>
    )
  }

  if (submission.isError) {
    return (
      <PracticeLayout>
        <ErrorView error={submission.error} messages={SUBMISSION_ERROR_MESSAGES} onRetry={() => submission.refetch()}>
          <Link to={`${PATH.MYPAGE}?tab=practice`} className={SECONDARY_BUTTON}>
            연습 기록 보기
          </Link>
        </ErrorView>
      </PracticeLayout>
    )
  }

  const { problem, content, submittedAt } = submission.data

  // 평가 결과는 따로 계속 확인하는 값을 먼저 쓰고, 아직 없으면 풀이에 함께 온 값을 쓴다
  const currentEvaluation = evaluation.data ?? submission.data.evaluation

  return (
    <PracticeLayout>
      <div className="mx-auto max-w-220">
        <div className="flex flex-col gap-5">
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-muted">
              {problem.fieldName} · {formatDateTime(submittedAt)} 제출
            </p>
            <h1 className="mt-2 text-[28px] leading-[1.2] font-extrabold tracking-[-0.035em] text-balance sm:text-[36px]">{problem.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={practiceProblemPath(problem.practiceProblemId)} className={SECONDARY_BUTTON}>
              <RotateCcw aria-hidden="true" size={16} />
              같은 문제 다시 풀기
            </Link>
            <Link to={PATH.PRACTICE} className={PRIMARY_BUTTON}>
              <Sparkles aria-hidden="true" size={16} />새 문제 풀기
            </Link>
          </div>
        </div>

        <div className="mt-8">
          <EvaluationSection
            key={practiceSubmissionId}
            practiceSubmissionId={practiceSubmissionId}
            evaluation={currentEvaluation}
            query={evaluation}
          />
        </div>

        <details className="group mt-6 rounded-[18px] border border-line bg-surface">
          <summary className="cursor-pointer list-none px-6 py-4 text-[15px] font-extrabold">
            제출한 답안 보기
            <span className="ml-2 text-[12.5px] font-semibold text-muted group-open:hidden">펼치기</span>
          </summary>
          <p className="whitespace-pre-wrap border-t border-line px-6 py-5 text-[14px] leading-7">{content}</p>
        </details>

        <details className="group mt-3 rounded-[18px] border border-line bg-surface">
          <summary className="cursor-pointer list-none px-6 py-4 text-[15px] font-extrabold">
            문제 다시 보기
            <span className="ml-2 text-[12.5px] font-semibold text-muted group-open:hidden">펼치기</span>
          </summary>
          <div className="border-t border-line px-6 py-5">
            <ProblemView problem={problem} headingLevel={2} />
          </div>
        </details>
      </div>
    </PracticeLayout>
  )
}

// 채점 상태에 따라 기다림, 평가 오류, 결과 중 하나를 보여 준다
// - evaluation: 지금 알고 있는 평가 결과 (status만 있을 수 있음)
// - query: 평가 결과를 계속 확인하는 react-query 결과. 확인 중 오류가 나면 알린다
export function EvaluationSection({ practiceSubmissionId, evaluation, query }) {
  const regrade = useRegradePracticeSubmission(practiceSubmissionId)
  const status = evaluation?.status

  // 처음 통과했으면 받은 포인트와 레벨업을 점수 옆에 같이 알린다
  if (status === SUBMISSION_STATUS.DONE) {
    return (
      <EvaluationView evaluation={evaluation}>
        {evaluation.reward && <RewardNotice reward={evaluation.reward} />}
      </EvaluationView>
    )
  }

  if (status === SUBMISSION_STATUS.FAILED) {
    return (
      <div role="alert" className="rounded-[18px] border border-line bg-surface px-5.5 py-5">
        <div className="flex items-start gap-3">
          <AlertTriangle aria-hidden="true" size={22} className="mt-0.5 flex-none text-error" />
          <div className="min-w-0">
            <h2 className="text-[16px] font-extrabold">평가 오류: 채점을 마치지 못했어요</h2>
            <p className="mt-1 text-[13.5px] leading-6 text-label">
              답안이 기준에 못 미친 게 아니라, AI 채점 중에 문제가 생겼어요. 제출한 답안 그대로 다시 채점할 수 있어요.
            </p>
            {regrade.isError && (
              <p className="mt-2 text-[13px] text-error">{getErrorMessage(regrade.error, REGRADE_ERROR_MESSAGES)}</p>
            )}
            {/* 결과 확인이 실패했으면, 보이는 '평가 오류'가 예전 결과일 수 있다 (다른 탭에서 다시 채점한 경우 등) */}
            {query.isError && (
              <p className="mt-2 text-[13px] text-error">
                최신 채점 상태를 확인하지 못했어요. {getErrorMessage(query.error)}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => regrade.mutate()}
                disabled={regrade.isPending}
                className="inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw aria-hidden="true" size={16} />
                {regrade.isPending ? '요청하는 중...' : '다시 채점하기'}
              </Button>
              {query.isError && (
                <Button variant="outline" onClick={() => query.refetch()} disabled={query.isFetching}>
                  결과 다시 확인
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 채점 중 (또는 아직 상태를 모름)
  return <WaitingView query={query} />
}

// 채점을 기다리는 화면. 보통 얼마나 걸리는지 알려 주고, 그보다 오래 걸리면 나가도 괜찮다고 안내를 바꾼다
// 확인 중 오류가 나면 다시 확인 버튼을 준다
function WaitingView({ query }) {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [])

  // 결과를 확인하다 오류가 나서 더는 묻지 않는 상태
  const stopped = query.isError && query.fetchStatus === 'idle'

  return (
    // 낮은 PC 창에서는 오리를 글 왼쪽에 작게 두어, 카드를 내리지 않아도 안내가 보이게 한다
    <div
      role="status"
      className="flex flex-col items-center rounded-[18px] border border-line bg-surface px-6 py-8 text-center lg:[@media(max-height:52rem)]:flex-row lg:[@media(max-height:52rem)]:justify-center lg:[@media(max-height:52rem)]:gap-5 lg:[@media(max-height:52rem)]:py-5 lg:[@media(max-height:52rem)]:text-left"
    >
      <img src={duckPoster} alt="" className="size-44 animate-float lg:[@media(max-height:52rem)]:size-28" />
      <div className="flex flex-col items-center lg:[@media(max-height:52rem)]:items-start">
        <h2 className="mt-2 flex items-center gap-2 text-[20px] font-extrabold tracking-tight">
          <LoaderCircle aria-hidden="true" size={20} className="animate-spin" />
          AI가 채점하고 있어요
        </h2>
        <p className="mt-1.5 max-w-[440px] text-[13.5px] leading-6 text-balance text-label">
          {isSlow
            ? '평소보다 조금 더 걸리고 있어요. 조금만 더 기다려 주세요.'
            : '보통 1분 안에 끝나요. 결과는 이 화면에 바로 나와요.'}
        </p>
        {isSlow && (
          <p className="mt-1 max-w-[440px] text-[13px] leading-6 text-balance text-muted">
            이 화면을 나가도 채점은 계속되고, 마이페이지의 연습 기록에서 결과를 볼 수 있어요.
          </p>
        )}
        {stopped && (
          <div className="mt-4 flex flex-col items-center gap-2 lg:[@media(max-height:52rem)]:items-start">
            <p className="text-[13px] text-error">{getErrorMessage(query.error)}</p>
            <Button variant="outline" onClick={() => query.refetch()}>
              결과 다시 확인
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
