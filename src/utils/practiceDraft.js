// 연습 문제에서 쓰던 답안을 잠깐 보관하는 곳(sessionStorage)
// 새로고침하거나 다른 화면에 다녀와도 이 탭 안에서는 남고, 제출하면 지운다
// 브라우저가 저장소를 막아 두거나 꽉 차 있으면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다

const DRAFT_PREFIX = 'orot.practice.draft.'
const draftKey = (practiceProblemId) => `${DRAFT_PREFIX}${practiceProblemId}`

// 보관한 답안을 꺼낸다. 없거나 꺼내지 못하면 빈 글
export function readDraft(practiceProblemId) {
  try {
    return sessionStorage.getItem(draftKey(practiceProblemId)) ?? ''
  } catch {
    return ''
  }
}

// 답안을 보관한다. 빈 글이면 지운다. 실패해도 화면의 답안은 그대로 남는다
export function saveDraft(practiceProblemId, content) {
  try {
    if (content) sessionStorage.setItem(draftKey(practiceProblemId), content)
    else sessionStorage.removeItem(draftKey(practiceProblemId))
  } catch {
    // 보관만 못 할 뿐이라 넘어간다
  }
}

// 보관한 답안을 지운다
export function removeDraft(practiceProblemId) {
  try {
    sessionStorage.removeItem(draftKey(practiceProblemId))
  } catch {
    // 지우지 못해도 다음 동작(결과 화면 이동)은 이어진다
  }
}

// 보관한 연습 답안을 모두 지운다. 로그아웃·로그인 만료 때 불러서 다음 사람에게 앞사람 답안이 보이지 않게 한다
export function clearAllDrafts() {
  try {
    // 지우는 동안 목록이 바뀌므로 이름을 먼저 모아 둔다
    const keys = Object.keys(sessionStorage).filter((key) => key.startsWith(DRAFT_PREFIX))
    keys.forEach((key) => sessionStorage.removeItem(key))
  } catch {
    // 저장소를 쓸 수 없으면 보관한 답안도 없다
  }
}
