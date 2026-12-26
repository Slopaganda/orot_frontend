import { Minimize2 } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import ChatHeaderButton from '../../../components/chatbot/components/ChatHeaderButton.jsx'
import ChatSidebar from '../../../components/chatbot/components/ChatSidebar.jsx'
import ChatView from '../../../components/chatbot/components/ChatView.jsx'
import useChatbotContext from '../../../components/chatbot/hooks/useChatbotContext.js'
import useIsWide from '../../../components/chatbot/hooks/useIsWide.js'
import { CHATBOT_NAME } from '../../../constants/chatbot.js'
import { PATH } from '../../../constants/paths.js'

// 챗봇 크게 보기 화면. 왼쪽에 지난 대화와 오리, 오른쪽에 대화가 있고 헤더 아래를 가득 채운다
// 좁은 화면에서는 왼쪽 칸 없이 작은 창과 같은 모양으로 보여 준다
export default function ChatPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const isWide = useIsWide()
  const { chat, setOpen } = useChatbotContext()

  // 보던 화면으로 돌아가 작은 창을 연다. 주소로 바로 들어왔으면 돌아갈 화면이 없어 메인으로 간다
  const shrink = () => {
    setOpen(true)
    if (state?.from) navigate(-1)
    else navigate(PATH.HOME, { replace: true })
  }

  return (
    <div className="mx-auto -mb-6 flex h-[calc(100dvh-9.5rem)] min-h-110 w-full gap-6 max-lg:max-w-160 md:h-[calc(100dvh-6.5rem)]">
      <h1 className="sr-only">{CHATBOT_NAME}</h1>
      {isWide && <ChatSidebar chat={chat} />}
      <ChatView large={isWide} onNavigate={navigate}>
        <ChatHeaderButton icon={Minimize2} label="작게 보기" onClick={shrink} />
      </ChatView>
    </div>
  )
}
