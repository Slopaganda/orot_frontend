import { DAYS } from '../../../../utils/date.js'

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

// 추천 요청에 보낼 수 있는 상황·요구사항의 최대 글자 수(서버 제한)
const ANALYZE_TEXT_MAX = 5000

// POST: 화면 값 → 분야·태그 추천 요청. 제한을 넘는 글은 앞부분만 보낸다(저장하는 글은 그대로다)
export function toAnalyzeRequest({ title, situation, requirement }) {
  return {
    title,
    situation: situation.slice(0, ANALYZE_TEXT_MAX),
    requirement: requirement.slice(0, ANALYZE_TEXT_MAX),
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
  const day = DAYS[new Date(`${date}T${time}`).getDay()]
  const seconds = time.length === 5 ? ':00' : ''
  return `${date.replaceAll('-', '.')} (${day}) ${time}${seconds}`
}

// 고른 마감 날짜·시각이 지금과 같거나 이미 지났는지. 날짜를 아직 안 골랐으면 false
export function isPastDeadline(deadlineDate, deadlineTime) {
  if (!deadlineDate) return false
  return new Date(`${deadlineDate}T${deadlineTime || '00:00'}:00`) <= new Date()
}
