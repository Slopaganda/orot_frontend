// 제안 보내기 창에서 쓰던 글을 보관하는 곳(sessionStorage)
// 창을 닫거나 로그인이 끝나도 같은 탭에서 다시 열면 이어 쓸 수 있고, 제안을 보내거나 탭을 닫으면 지워진다
// 브라우저가 저장소를 막아 두면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다
import { currentMemberId } from './practiceDraft.js'

// 보관 이름. 기업의 회원 번호를 넣어, 같은 탭에서 다른 기업이 로그인해도 앞 기업의 글을 꺼내지 않게 한다
const draftKey = (userId) => `orot.offer.draft.${currentMemberId()}.${userId}`

// 이 인재에게 쓰던 글을 꺼낸다. 없으면 null
export function readOfferDraft(userId) {
  try {
    return JSON.parse(sessionStorage.getItem(draftKey(userId)))
  } catch {
    return null
  }
}

// 쓰던 글을 보관한다. form은 제안 보내기 창의 칸 값들이다
export function saveOfferDraft(userId, form) {
  try {
    sessionStorage.setItem(draftKey(userId), JSON.stringify(form))
  } catch {
    // 보관하지 못해도 창에 쓴 글은 그대로 보낼 수 있다
  }
}

// 보관한 글을 지운다
export function removeOfferDraft(userId) {
  try {
    sessionStorage.removeItem(draftKey(userId))
  } catch {
    // 저장소를 쓸 수 없으면 보관한 글도 없다
  }
}
