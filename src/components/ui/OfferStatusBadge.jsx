import { OFFER_STATUS } from '../../constants/headhunt.js'
import Badge from './Badge.jsx'

// 포지션 제안의 상태 알약. 구직자의 받은 제안과 기업의 보낸 제안이 같이 쓴다
export default function OfferStatusBadge({ status }) {
  const { label, tone } = OFFER_STATUS[status]
  return <Badge tone={tone}>{label}</Badge>
}
