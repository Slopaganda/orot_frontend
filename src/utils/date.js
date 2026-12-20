// 한 자리 숫자를 두 자리로 맞춘다. 9 → '09'
export const pad = (n) => String(n).padStart(2, '0')

// Date 객체를 '2026-12-20' 모양의 글자로 바꾼다
export const toDateString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// '2026-12-20' 글자를 Date 객체로 바꾼다. 비어 있으면 null
export const parseDate = (value) => (value ? new Date(`${value}T00:00:00`) : null)

// 요일 이름. Date의 getDay()가 0(일요일)부터라 순서를 맞춘다
export const DAYS = ['일', '월', '화', '수', '목', '금', '토']

// 마감일까지 남은 날. 예) 'D-2', 당일은 'D-DAY', 지났으면 '마감'
export function toDday(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(date)
  end.setHours(0, 0, 0, 0)
  const days = Math.round((end - today) / 86400000)
  return days > 0 ? `D-${days}` : days === 0 ? 'D-DAY' : '마감'
}

// '12.08 (화) 18:00'
export function toShortDateText(date) {
  return `${pad(date.getMonth() + 1)}.${pad(date.getDate())} (${DAYS[date.getDay()]}) ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

// '12.10 (목) 18:00 마감'
export function toDeadlineText(date) {
  return `${toShortDateText(date)} 마감`
}

// '2026.12.08 (화) 18:00'
export function toFullDateText(date) {
  return `${date.getFullYear()}.${toShortDateText(date)}`
}

// 마감까지 남은 시간을 D-day와 시계 문구로 바꾼다. now는 지금 시각(ms)
export function getCountdown(deadlineAt, now) {
  const SECOND = 1000
  const remaining = new Date(deadlineAt).getTime() - now

  if (remaining <= 0) return { closed: true, dday: '마감', clock: null }

  const days = Math.floor(remaining / (86400 * SECOND))
  if (days > 0) return { closed: false, dday: `D-${days}`, clock: null }

  const secondsLeft = Math.floor(remaining / SECOND)
  const hours = Math.floor(secondsLeft / 3600)
  const minutes = Math.floor((secondsLeft % 3600) / 60)
  const seconds = secondsLeft % 60
  return { closed: false, dday: 'D-DAY', clock: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` }
}
