// 연습 문제에서 쓰던 답안을 보관하는 곳(localStorage)
// 탭이나 브라우저를 닫았다가 다시 와도 이어서 풀 수 있고, 제출하면 지운다
// 로그아웃하거나 다른 회원이 로그인하면 지워서, 같은 컴퓨터를 쓰는 다른 사람이 보지 못하게 한다
// 브라우저가 저장소를 막아 두거나 꽉 차 있으면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다
import useAuthStore from '../stores/authStore.js'

const DRAFT_PREFIX = 'orot.practice.draft.'

// 답안을 모두 지울 때마다 새로 적는 표시. 이미 지워진 뒤에 다른 탭이 답안을 다시 보관하지 못하게 한다
const CLEARED_KEY = 'orot.practice.cleared'

// 이 기간 동안 손대지 않은 답안은 목록을 열 때 지운다
const KEEP_MS = 14 * 24 * 60 * 60 * 1000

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

// 보관 이름. 회원 번호를 넣어, 다른 사람이 로그인해도 앞사람 답안을 꺼내지 않게 한다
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

// 보관한 값을 읽는다. 모양이 다르면 null
function parseDraft(raw) {
  try {
    const value = JSON.parse(raw)
    return typeof value?.content === 'string' ? value : null
  } catch {
    return null
  }
}

// 이름이 prefix로 시작하는 보관함 이름을 모두 모은다
const findKeys = (prefix) => Object.keys(localStorage).filter((key) => key.startsWith(prefix))

// 보관한 답안을 { rev, content }로 꺼낸다. 없거나 꺼내지 못하면 { rev: null, content: '' }
export function readDraft(ownerId, practiceProblemId) {
  const empty = { rev: null, content: '' }
  try {
    const key = draftKey(ownerId, practiceProblemId)
    return (key && parseDraft(localStorage.getItem(key))) ?? empty
  } catch {
    return empty
  }
}

// 답안을 보관한다. 보관했으면 true, 못 했으면 false
// - problem: 풀고 있는 문제. 목록에 보여 줄 제목·분야·난이도를 같이 적는다
// - rev: 이 풀이 화면의 번호
// 아직 쓰지 않은 문제도 돌아올 수 있게 보관하되, 받기만 한 문제가 쌓이지 않게 마지막 하나만 남긴다
export function saveDraft(ownerId, problem, content, rev) {
  try {
    const key = draftKey(ownerId, problem.practiceProblemId)
    // 다른 탭에서 로그아웃해 답안을 지웠으면 다시 보관하지 않는다
    if (!key || localStorage.getItem(CLEARED_KEY) !== clearedMark) return false

    if (!content) {
      findKeys(`${DRAFT_PREFIX}${ownerId}.`)
        .filter((other) => other !== key && !parseDraft(localStorage.getItem(other))?.content)
        .forEach((other) => localStorage.removeItem(other))
    }

    const { title, fieldName, difficulty } = problem
    localStorage.setItem(key, JSON.stringify({ rev, content, title, fieldName, difficulty, savedAt: Date.now() }))
    return true
  } catch {
    return false
  }
}

// 이 회원이 풀던 문제 목록. 마지막에 쓴 것부터 돌려준다. 오래된 답안은 이때 지운다
export function listDrafts(ownerId) {
  if (!ownerId) return []
  try {
    const prefix = draftKey(ownerId, '')
    if (!prefix) return []

    const drafts = []
    findKeys(prefix).forEach((key) => {
      const draft = parseDraft(localStorage.getItem(key))
      if (!draft || !(Date.now() - draft.savedAt < KEEP_MS)) localStorage.removeItem(key)
      else drafts.push({ ...draft, practiceProblemId: key.slice(prefix.length) })
    })
    return drafts.sort((a, b) => b.savedAt - a.savedAt)
  } catch {
    return []
  }
}

// 풀던 문제 하나를 지운다
export function removeDraft(ownerId, practiceProblemId) {
  try {
    const key = draftKey(ownerId, practiceProblemId)
    if (key) localStorage.removeItem(key)
  } catch {
    // 지우지 못하면 목록에 그대로 남는다
  }
}

// 다른 탭에서 이 문제의 답안을 고치거나 지우면 onChange를 부른다. 고쳤으면 그 답안 { rev, content }, 없어졌으면 null을 넘긴다
// 돌려주는 함수를 부르면 그만 지켜본다
export function watchDraft(ownerId, practiceProblemId, onChange) {
  const key = `${DRAFT_PREFIX}${ownerId}.${practiceProblemId}`
  const handleStorage = (e) => e.key === key && onChange(parseDraft(e.newValue))
  window.addEventListener('storage', handleStorage)
  return () => window.removeEventListener('storage', handleStorage)
}

// 제출한 화면(rev)이 마지막으로 보관한 답안이고, 글도 제출한 답안과 같을 때만 지운다
// 제출이 끝나기 전에 같은 문제를 다시 열어 초안을 만들었다면, 글이 같아도 다른 화면 것이라 남겨 둔다
export function removeSubmittedDraft(ownerId, practiceProblemId, submittedContent, rev) {
  const saved = readDraft(ownerId, practiceProblemId)
  if (saved.rev === rev && saved.content === submittedContent) removeDraft(ownerId, practiceProblemId)
}

// 저장소에 적힌 '모두 지움' 표시를 읽는다
function readClearedMark() {
  try {
    return localStorage.getItem(CLEARED_KEY)
  } catch {
    return null
  }
}

// 이 탭이 지금 로그인 정보를 받았을 때의 '모두 지움' 표시
let clearedMark = readClearedMark()

// 보관한 연습 답안을 지운다. keepMemberId를 넘기면 그 회원의 답안은 남긴다
function clearDrafts(keepMemberId) {
  try {
    findKeys(DRAFT_PREFIX)
      .filter((key) => !keepMemberId || !key.startsWith(`${DRAFT_PREFIX}${keepMemberId}.`))
      .forEach((key) => localStorage.removeItem(key))
  } catch {
    // 저장소를 쓸 수 없으면 보관한 답안도 없다
  }
}

// 로그아웃·로그인 만료로 토큰이 사라지는 순간 보관한 답안을 모두 지우고,
// 다른 회원으로 로그인하면 앞사람 답안을 지운다
// (로그아웃 코드를 고치지 않고, 로그인 정보가 바뀌는 것을 여기서 지켜본다)
useAuthStore.subscribe((state, prevState) => {
  if (state.accessToken === prevState.accessToken) return

  if (!state.accessToken) {
    clearDrafts()
    try {
      localStorage.setItem(CLEARED_KEY, newDraftRev())
    } catch {
      // 표시를 적지 못해도 답안은 이미 지웠다
    }
    return
  }

  // 토큰을 새로 받았으면 지금 로그인이 살아 있는 것이라, 이제부터 다시 보관할 수 있다
  clearedMark = readClearedMark()

  const memberId = memberIdFromToken(state.accessToken)
  if (memberId !== memberIdFromToken(prevState.accessToken)) clearDrafts(memberId)
})
