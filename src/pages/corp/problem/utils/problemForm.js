// 입력값의 처음 모양. 모든 단계의 값을 한 객체에 담는다
export const EMPTY_FORM = {
  title: '',
  situation: '',
  settings: {
    visibility: 'public',
    timeLimit: 60,
    deadlineDate: '',
    deadlineTime: '18:00',
  },
  requirement: '',
  criteria: '',
  fieldNames: [],
  tags: [],
}

// POST: 화면 값 → 서버 요청
export function toCreateRequest({ title, situation, settings }) {
  const { visibility, timeLimit, deadlineDate, deadlineTime } = settings
  return {
    title,
    situation,
    deadlineAt: deadlineDate ? `${deadlineDate}T${deadlineTime}:00` : null,
    timeLimitMinutes: visibility === 'private' ? timeLimit : null,
  }
}

// PUT: 화면 값 → 서버 요청. 모두 덮어쓰므로 전부 담는다
export function toUpdateRequest(form) {
  return {
    ...toCreateRequest(form),
    requirement: form.requirement,
    criteria: form.criteria,
    tags: form.tags,
    fieldNames: form.fieldNames,
  }
}

// GET: 서버 응답 → 화면 값
export function toForm({ title, situation, requirement, criteria, deadlineAt, timeLimitMinutes, fieldNames, tags }) {
  return {
    title,
    situation: situation ?? '',
    settings: {
      visibility: timeLimitMinutes ? 'private' : 'public',
      timeLimit: timeLimitMinutes ?? EMPTY_FORM.settings.timeLimit,
      deadlineDate: deadlineAt?.slice(0, 10) ?? '',
      deadlineTime: deadlineAt?.slice(11, 16) ?? EMPTY_FORM.settings.deadlineTime,
    },
    requirement: requirement ?? '',
    criteria: criteria ?? '',
    fieldNames,
    tags,
  }
}

// 서버의 수정 시각(updatedAt)을 "2026.12.11 (금) 14:32:05" 모양으로 바꾼다
export function formatSavedAt(updatedAt) {
  const [date, time] = updatedAt.slice(0, 19).split('T')
  const day = '일월화수목금토'[new Date(`${date}T${time}`).getDay()]
  const seconds = time.length === 5 ? ':00' : ''
  return `${date.replaceAll('-', '.')} (${day}) ${time}${seconds}`
}

// 고른 마감 날짜·시각이 지금과 같거나 이미 지났는지. 날짜를 아직 안 골랐으면 false
export function isPastDeadline(deadlineDate, deadlineTime) {
  if (!deadlineDate) return false
  return new Date(`${deadlineDate}T${deadlineTime || '00:00'}:00`) <= new Date()
}

// 마감일까지 남은 날. 예) 'D-11', 당일은 'D-DAY'
export function toDday(deadlineDate) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Math.round((new Date(`${deadlineDate}T00:00:00`) - today) / 86400000)
  return days > 0 ? `D-${days}` : days === 0 ? 'D-DAY' : '마감'
}
