// 연습 문제 화면에서 쓰는 작은 함수들

import { pad } from '../../../../utils/date.js'

// 서버 오류를 화면 문구로 바꾼다. 어떤 오류인지는 문구가 아니라 code로 구분한다
// - messages: 화면마다 따로 보여 줄 문구. 예) { PRACTICE_PROBLEM_NOT_FOUND: '문제를 찾을 수 없어요.' }
export function getErrorMessage(error, messages = {}) {
  // 서버의 답을 받지 못했을 때 (인터넷 끊김 등)
  if (!error?.response) return '서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'

  const code = error.response.data?.code

  if (code && messages[code]) return messages[code]
  if (code === 'INVALID_INPUT') return error.response.data.message
  return '잠시 후 다시 시도해 주세요.'
}

// 서버가 주는 '2026-12-11T12:30:05' 모양의 시각을 '2026.12.11 12:30'으로 바꾼다
export function formatDateTime(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 1234 → '1,234'
export const formatNumber = (n) => Number(n ?? 0).toLocaleString('ko-KR')

// 평가 기준 점수의 합 = 만점
export const sumMaxScore = (items = []) => items.reduce((sum, item) => sum + (item.maxScore ?? 0), 0)
