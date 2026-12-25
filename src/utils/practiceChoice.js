// 연습 문제를 받을 때 마지막에 고른 분야와 난이도를 기억하는 곳(localStorage)
// 브라우저가 저장소를 막아 두면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다
import { DIFFICULTIES, PRACTICE_FIELDS } from '../constants/practice.js'
import { currentMemberId } from './practiceDraft.js'

// 보관 이름. 회원 번호를 넣어, 같은 컴퓨터를 쓰는 다른 사람이 고른 값을 꺼내지 않게 한다
const choiceKey = () => `orot.practice.choice.${currentMemberId()}`

// 기억한 { fieldId, difficulty }. 없거나 지금은 없는 분야·난이도면 null
export function readChoice() {
  const empty = { fieldId: null, difficulty: null }
  try {
    const { fieldId, difficulty } = JSON.parse(localStorage.getItem(choiceKey())) ?? empty
    const isKnown =
      PRACTICE_FIELDS.some(({ id }) => id === fieldId) && DIFFICULTIES.some(({ value }) => value === difficulty)
    return isKnown ? { fieldId, difficulty } : empty
  } catch {
    return empty
  }
}

// 고른 분야와 난이도를 기억한다
export function saveChoice(fieldId, difficulty) {
  try {
    localStorage.setItem(choiceKey(), JSON.stringify({ fieldId, difficulty }))
  } catch {
    // 기억하지 못하면 다음에 다시 고른다
  }
}
