import Button from '../../../../../components/ui/Button.jsx'
import { useSubmissionEvaluation } from '../../../../../hooks/useSubmission.js'
import { toFullDateText } from '../../../../../utils/date.js'
import MyPageCard from '../MyPageCard.jsx'

// 평가가 끝난 풀이의 AI 피드백. 평가 기준과 항목별 판정은 기업만 볼 수 있어 보여 주지 않는다
export default function FeedbackCard({ submissionId }) {
  // 평가 결과 불러오기. 풀이 상세와 따로 불러온다
  const { data, isPending, isError, error, refetch } = useSubmissionEvaluation(submissionId)

  // 평가 결과가 없는 경우
  const notFound = error?.response?.status === 404

  return (
    <MyPageCard title="AI 피드백">
      {/* 불러오는 중 */}
      {isPending && <p className="text-sm text-muted">평가 결과를 불러오는 중이에요.</p>}
      {/* 불러오지 못했을 때. 이 칸 안에서만 안내한다 */}
      {isError && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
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
          {/* 답안으로 보기 어렵다고 판단된 경우 */}
          {data.status === 'INVALID' && (
            <p className="mb-2 text-sm font-bold">문제에 대한 답안으로 보기 어려워 항목별 평가는 하지 않았어요.</p>
          )}
          {/* 참여자에게 주는 피드백 */}
          <p className="text-sm leading-7 whitespace-pre-line wrap-anywhere text-label">
            {data.participantFeedback || '남겨진 피드백이 없어요.'}
          </p>
          {/* 평가 시각 */}
          {data.evaluatedAt && (
            <p className="mt-2 text-[12.5px] text-muted tabular-nums">
              {toFullDateText(new Date(data.evaluatedAt))} 평가
            </p>
          )}
        </>
      )}
    </MyPageCard>
  )
}
