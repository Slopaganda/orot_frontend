import { Sparkles } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import { corpAnswerPath } from '../../../../constants/paths.js'
import { useAnswerReview } from '../../../../hooks/useAnswerReviews.js'

// 불러오는 중·오류 카드. 오른쪽 칸 안에 들어가는 크기라서 화면 전체용 Message 대신 카드 안에 직접 쓴다
const PLAIN = 'rounded-[20px] border border-corp-navy-soft bg-corp-canvas px-6 py-5.5'

// 모집 마감 문제 상세의 답안 검토 카드. 답안 검토 화면으로 가는 입구이고, 통과한 답안 수를 보여 준다
export default function AnswerReviewCard({ problemId }) {
  // 지금 문제 상세 주소. 답안 상세에서 돌아올 때 쓴다
  const { pathname } = useLocation()
  const { data, error, isPending, isError, refetch } = useAnswerReview(problemId)

  if (isPending) {
    return (
      <p className={`${PLAIN} text-center text-[13.5px] font-semibold text-muted`}>
        답안 검토 정보를 불러오는 중이에요.
      </p>
    )
  }

  if (isError) {
    return (
      <div className={`${PLAIN} flex flex-col items-center gap-3 text-center text-[13.5px] font-semibold text-muted`}>
        <p>답안 검토 정보를 불러오지 못했어요.</p>
        {/* 없는 문제(404)는 다시 불러도 같아서 버튼을 두지 않는다 */}
        {error?.response?.status !== 404 && (
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        )}
      </div>
    )
  }

  // 평가 진행 상태, AI 1차 평가를 통과한 답안 수, 제출된 답안 수
  const { reviewState, passCount, submissionCount } = data.problem

  // 아직 평가가 끝나지 않은 답안이 하나라도 있으면 평가 중이다
  const evaluating = reviewState === 'EVALUATING'

  // 평가가 끝났어도 통과한 답안이 없으면 갈 곳이 없다
  if (!evaluating && passCount === 0) {
    return (
      <div className="rounded-[20px] bg-corp-navy px-6 py-5.5 text-surface">
        <p className="flex items-center gap-1.5 text-[13px] font-bold text-corp-navy-soft">
          <Sparkles aria-hidden="true" size={14} />
          AI 1차 평가 완료
        </p>
        <p className="mt-2 text-[18px] leading-snug font-extrabold tracking-[-0.02em] break-keep">
          통과한 답안이 없어요
        </p>
        <p className="mt-1 text-[13.5px] font-medium text-corp-navy-soft break-keep">
          {submissionCount > 0 ? '제출된 답안이 평가 기준을 통과하지 못했어요.' : '제출된 답안이 없어요.'}
        </p>
      </div>
    )
  }

  return (
    <Link
      to={corpAnswerPath(problemId)}
      state={{ from: pathname }}
      className="block rounded-[20px] bg-corp-navy px-6 py-5.5 text-surface"
    >
      <p className="flex items-center gap-1.5 text-[13px] font-bold text-corp-navy-soft">
        <Sparkles aria-hidden="true" size={14} />
        {evaluating ? 'AI 1차 평가 중' : 'AI 1차 평가 완료'}
      </p>
      <p className="mt-2 text-[18px] leading-snug font-extrabold tracking-[-0.02em] break-keep">
        {evaluating ? <>{submissionCount}개 답안을 평가하고 있어요</> : <>{passCount}개 답안이 전달되었어요</>}
      </p>
      <p className="mt-1 text-[13.5px] font-medium text-corp-navy-soft break-keep">
        {evaluating ? '평가가 끝나면 통과한 답안을 볼 수 있어요.' : '평가 기준을 통과한 답안만 모았어요.'}
      </p>
      <span className="mt-4 flex min-h-11.5 items-center justify-center rounded-xl bg-surface text-[15px] font-extrabold text-corp-navy">
        {evaluating ? '평가 현황 보기' : '검토하기'}
      </span>
    </Link>
  )
}
