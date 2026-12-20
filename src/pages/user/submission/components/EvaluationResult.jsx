import Button from '../../../../components/ui/Button.jsx'
import { useSubmissionEvaluation } from '../../../../hooks/useSubmission.js'
import { toFullDateText } from '../../../../utils/date.js'

// 평가가 끝난 풀이의 AI 피드백. 평가 기준과 항목별 판정은 기업만 볼 수 있어 보여 주지 않는다
export default function EvaluationResult({ submissionId }) {
  const { data, isPending, isError, error, refetch } = useSubmissionEvaluation(submissionId)
  const notFound = error?.response?.status === 404

  return (
    <div className="mt-5 border-t border-line pt-5">
      <h3 className="text-[15px] font-extrabold">AI 피드백</h3>
      {isPending && <p className="mt-2 text-sm text-muted">평가 결과를 불러오는 중이에요.</p>}
      {isError && (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
          {notFound ? '평가 결과를 찾을 수 없어요.' : '평가 결과를 불러오지 못했어요.'}
          {!notFound && (
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              다시 불러오기
            </Button>
          )}
        </div>
      )}
      {data && !notFound && (
        <>
          {data.status === 'INVALID' && (
            <p className="mt-2 text-sm font-bold">문제에 대한 답안으로 보기 어려워 항목별 평가는 하지 않았어요.</p>
          )}
          <p className="mt-2 text-sm leading-7 whitespace-pre-line wrap-anywhere text-label">
            {data.participantFeedback || '남겨진 피드백이 없어요.'}
          </p>
          {data.evaluatedAt && (
            <p className="mt-2 text-[12.5px] text-muted tabular-nums">
              {toFullDateText(new Date(data.evaluatedAt))} 평가
            </p>
          )}
        </>
      )}
    </div>
  )
}
