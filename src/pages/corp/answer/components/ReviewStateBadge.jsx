import Badge from '../../../../components/ui/Badge.jsx'

// 답안 검토 상태 알약. state는 서버의 reviewState(REVIEWABLE, EVALUATING)
export default function ReviewStateBadge({ state }) {
  const reviewable = state === 'REVIEWABLE'

  return (
    <Badge className={reviewable ? 'bg-green-bg text-green-ink' : 'bg-blue-bg text-blue-ink'}>
      {reviewable ? '검토 가능' : 'AI 평가 중'}
    </Badge>
  )
}
