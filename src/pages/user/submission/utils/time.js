import { pad } from '../../../../utils/date.js'

// 서버 시각(한국 시간 LocalDateTime)을 ms로 바꾸고, 화면용 시간 문구를 만든다
export function parseServerTime(value) {
  if (!value) return null
  const [main, fraction = ''] = value.split('.')
  return Date.parse(`${main}.${fraction.padEnd(3, '0').slice(0, 3)}+09:00`)
}

export function formatRemaining(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  return `${pad(hours)}:${pad(minutes)}:${pad(total % 60)}`
}

const KST = 'Asia/Seoul'

const clockFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: KST, hour: 'numeric', minute: '2-digit' })
export const formatClock = (ms) => clockFormat.format(ms)

const dayFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: KST, month: 'long', day: 'numeric' })
const weekdayFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: KST, weekday: 'short' })
const hourFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: KST,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export const formatDeadline = (ms) => `${dayFormat.format(ms)} (${weekdayFormat.format(ms)}) ${hourFormat.format(ms)}`

const dateKeyFormat = new Intl.DateTimeFormat('en-CA', { timeZone: KST })
export function formatDday(deadlineMs, nowMs) {
  const days = Math.round(
    (Date.parse(dateKeyFormat.format(deadlineMs)) - Date.parse(dateKeyFormat.format(nowMs))) / 86_400_000,
  )
  return days > 0 ? `D-${days}` : 'D-day '
}
