import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getChatMessages, getChatSessions, saveConsult, sendChatMessage } from '../api/chatbotAPI.js'

const chatbotKeys = {
  sessions: ['chatbot', 'sessions'],
  messages: (sessionId) => ['chatbot', 'messages', sessionId],
}

// 질문 보내기. mutateAsync({ sessionId, content })로 부른다
export function useSendChatMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: sendChatMessage,
    // 인터넷이 끊기면 기다리지 않고 바로 실패를 알린다
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatbotKeys.sessions }),
  })
}

// 끝난 분야 상담 저장하기. mutateAsync({ sessionId, answers })로 부른다
export function useSaveConsult() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveConsult,
    networkMode: 'always',
    onSuccess: () => queryClient.invalidateQueries({ queryKey: chatbotKeys.sessions }),
  })
}

// 지난 대화 목록
export function useChatSessions() {
  return useQuery({ queryKey: chatbotKeys.sessions, queryFn: getChatSessions })
}

// 다시 연 지난 대화의 내용. 이어서 나눈 말은 화면이 따로 들고 있으므로, 겹치지 않게 열 때 한 번만 받는다
export function useChatMessages(sessionId) {
  return useQuery({
    queryKey: chatbotKeys.messages(sessionId),
    queryFn: () => getChatMessages(sessionId),
    enabled: sessionId !== null,
    staleTime: Infinity,
    gcTime: 0,
  })
}
