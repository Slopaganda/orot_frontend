import { createContext, use } from 'react'

export const ChatbotContext = createContext(null)

// ChatbotProvider가 나눠 주는 챗봇 상태. 헤더의 작은 창과 크게 보기 페이지가 같은 대화를 보게 한다
// - chat: useChatConversation이 돌려준 대화 상태와 동작
// - open, setOpen: 작은 창이 열려 있는지
// - duckPaused, setDuckPaused: 작은 창의 오리를 멈췄는지
export default function useChatbotContext() {
  return use(ChatbotContext)
}
