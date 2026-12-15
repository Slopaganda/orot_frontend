// 연습 문제에서 쓰던 답안을 잠깐 보관하는 곳(sessionStorage)
// 새로고침하거나 다른 화면에 다녀와도 이 탭 안에서는 남고, 제출하면 지운다
// 브라우저가 저장소를 막아 두거나 꽉 차 있으면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다
import useAuthStore from '../stores/authStore.js'

const DRAFT_PREFIX = 'orot.practice.draft.'

// 액세스 토큰에서 회원 번호를 꺼낸다. 토큰 가운데 조각(payload)의 sub 값이다
// 토큰이 없거나 읽지 못하면 null
export function memberIdFromToken(token) {
  try {
    const payload = token?.split('.')[1]
    if (!payload) return null
    // base64url → base64 로 바꿔서 읽는다
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const { sub } = JSON.parse(json)
    return sub ? String(sub) : null
  } catch {
    return null
  }
}

// 지금 로그인한 회원 번호. 없으면 null
export function currentMemberId() {
  return memberIdFromToken(useAuthStore.getState().accessToken)
}

// 보관 이름. 회원 번호를 넣어, 같은 탭에서 다른 사람이 로그인해도 앞사람 답안을 꺼내지 않게 한다
// ownerId는 풀이 화면을 열 때의 회원 번호다. 그사이 다른 회원으로 바뀌었으면 null을 돌려줘서
// 앞사람 답안을 새 회원 이름으로 보관하거나, 새 회원의 답안을 지우지 않게 한다
function draftKey(ownerId, practiceProblemId) {
  if (!ownerId || ownerId !== currentMemberId()) return null
  return `${DRAFT_PREFIX}${ownerId}.${practiceProblemId}`
}

// 풀이 화면 하나를 구분하는 번호. 화면을 열 때마다 새로 만든다
// 초안에 이 번호를 같이 적어 두어, 늦게 끝난 제출이 다른 화면에서 새로 쓴 초안을 지우지 않게 한다
export function newDraftRev() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

// 보관한 값을 { rev, content }로 읽는다. 예전 모양(글만 보관)이면 rev 없이 글만 돌려준다
function parseDraft(raw) {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    if (typeof value?.content === 'string') return value
  } catch {
    // 예전 모양이라 그대로 쓴다
  }
  return { rev: null, content: raw }
}

// 보관한 답안을 { rev, content }로 꺼낸다. 없거나 꺼내지 못하면 { rev: null, content: '' }
export function readDraft(ownerId, practiceProblemId) {
  const empty = { rev: null, content: '' }
  try {
    const key = draftKey(ownerId, practiceProblemId)
    return (key && parseDraft(sessionStorage.getItem(key))) ?? empty
  } catch {
    return empty
  }
}

// 답안을 보관한다. rev는 이 풀이 화면의 번호. 빈 글이면 지운다. 실패해도 화면의 답안은 그대로 남는다
export function saveDraft(ownerId, practiceProblemId, content, rev) {
  try {
    const key = draftKey(ownerId, practiceProblemId)
    if (!key) return
    if (content) sessionStorage.setItem(key, JSON.stringify({ rev, content }))
    else sessionStorage.removeItem(key)
  } catch {
    // 보관만 못 할 뿐이라 넘어간다
  }
}

// 제출한 화면(rev)이 마지막으로 보관한 답안이고, 글도 제출한 답안과 같을 때만 지운다
// 제출이 끝나기 전에 같은 문제를 다시 열어 초안을 만들었다면, 글이 같아도 다른 화면 것이라 남겨 둔다
export function removeSubmittedDraft(ownerId, practiceProblemId, submittedContent, rev) {
  try {
    const key = draftKey(ownerId, practiceProblemId)
    if (!key) return
    const saved = parseDraft(sessionStorage.getItem(key))
    if (saved && saved.rev === rev && saved.content === submittedContent) sessionStorage.removeItem(key)
  } catch {
    // 지우지 못해도 다음 동작(결과 화면 이동)은 이어진다
  }
}

// 보관한 연습 답안을 모두 지운다
function clearAllDrafts() {
  try {
    // 지우는 동안 목록이 바뀌므로 이름을 먼저 모아 둔다
    const keys = Object.keys(sessionStorage).filter((key) => key.startsWith(DRAFT_PREFIX))
    keys.forEach((key) => sessionStorage.removeItem(key))
  } catch {
    // 저장소를 쓸 수 없으면 보관한 답안도 없다
  }
}

// 로그아웃·로그인 만료로 토큰이 사라지는 순간 보관한 답안을 모두 지운다
// (로그아웃 코드를 고치지 않고, 로그인 정보가 바뀌는 것을 여기서 지켜본다)
useAuthStore.subscribe((state, prevState) => {
  if (prevState.accessToken && !state.accessToken) clearAllDrafts()
})
