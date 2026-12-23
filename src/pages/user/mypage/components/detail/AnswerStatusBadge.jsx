import Badge from '../../../../../components/ui/Badge.jsx'
import { RESULT_STATUS } from './detailStatus.js'

// 풀이 상태 이름표(작성 중, 제출 완료, AI 평가 중, 기업 전달 완료, 1차 탈락, 시간 초과, 취소함). 내 답안 제목 옆에 둔다
export default function AnswerStatusBadge({ status }) {
  const info = RESULT_STATUS[status]
  if (!info) return null
  return <Badge tone={info.tone}>{info.label}</Badge>
}
