// 챗봇에서 나누던 대화를 보관하는 곳(sessionStorage). 쓰던 글과 분야 상담도 들어 있다
// 새로고침하거나 헤더가 없는 화면에 다녀와도 이어지고, 로그아웃하거나 다른 회원이 로그인하거나 탭을 닫으면 지워진다
// 브라우저가 저장소를 막아 두면 오류가 나므로, 실패해도 화면이 멈추지 않게 조용히 넘어간다
import useAuthStore from '../../../stores/authStore.js'
import { currentMemberId, memberIdFromToken } from '../../../utils/practiceDraft.js'

const PREFIX = 'orot.chatbot.'

// 보관한 대화를 꺼낸다. 없거나 모양이 다르면 null
export function readChatDraft(memberId) {
  try {
    const chat = JSON.parse(sessionStorage.getItem(PREFIX + memberId))
    return Array.isArray(chat?.entries) && Array.isArray(chat.picks) ? chat : null
  } catch {
    return null
  }
}

// 대화를 보관한다. 그사이 로그아웃했거나 다른 회원으로 바뀌었으면 보관하지 않는다
export function saveChatDraft(memberId, chat) {
  if (memberId !== currentMemberId()) return
  try {
    sessionStorage.setItem(PREFIX + memberId, JSON.stringify(chat))
  } catch {
    // 보관하지 못해도 지금 화면의 대화는 그대로 남는다
  }
}

// 로그인한 회원의 것이 아닌 대화를 지운다. 로그인하지 않았으면 모두 지운다
useAuthStore.subscribe((state) => {
  if (!state.initialized) return
  const mine = PREFIX + memberIdFromToken(state.accessToken)
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(PREFIX) && key !== mine)
      .forEach((key) => sessionStorage.removeItem(key))
  } catch {
    // 저장소를 쓸 수 없으면 보관한 대화도 없다
  }
})
