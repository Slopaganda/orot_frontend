import Badge from '../../../../components/ui/Badge.jsx'

// 답안 검토 상태 알약. state는 서버의 reviewState(REVIEWABLE, EVALUATING)
// 문제 관리의 상태 색과 맞춘다: 검토 가능은 모집 마감(보라), AI 평가 중은 진행 중(파랑)
export default function ReviewStateBadge({ state }) {
  const reviewable = state === 'REVIEWABLE'

  return (
    <Badge className={reviewable ? 'bg-violet-bg text-violet-ink' : 'bg-blue-bg text-blue-ink'}>
      {reviewable ? '검토 가능' : 'AI 평가 중'}
    </Badge>
  )
}
