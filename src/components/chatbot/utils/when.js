import { toDayText } from '../../../utils/date.js'

// 대화를 나눈 때. 오늘이면 '오후 3:20', 아니면 '12.24'
export function toWhenText(createdAt) {
  const date = new Date(createdAt)
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
    : toDayText(date)
}
