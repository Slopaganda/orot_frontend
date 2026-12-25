// 보낸 제안에 온 답 중 이 브라우저에서 이미 본 것을 기억하는 곳(localStorage)
// 브라우저가 저장소를 막아 두면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다
import { currentMemberId } from './practiceDraft.js'

// 보관 이름. 회원 번호를 넣어, 다른 기업이 로그인하면 따로 센다
const seenKey = () => `orot.offer.seen.${currentMemberId()}`

// 이미 답을 본 제안의 번호들
export function readSeenOffers() {
  try {
    return JSON.parse(localStorage.getItem(seenKey())) ?? []
  } catch {
    return []
  }
}

// 이 제안들의 답을 봤다고 적는다
export function saveSeenOffers(offerIds) {
  try {
    localStorage.setItem(seenKey(), JSON.stringify([...new Set([...readSeenOffers(), ...offerIds])]))
  } catch {
    // 적지 못하면 이미 본 답에도 '새 답'이 보인다
  }
}
