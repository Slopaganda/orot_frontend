import axiosInstance from '../axios/axiosInstance.js'

// 질문을 보내고 답을 받는다. sessionId가 null이면 서버가 새 대화를 만든다
// 응답: { sessionId, messageId, content, sources: [{ type: 'GUIDE' | 'FIELD' | 'PROBLEM', title, problemId }] }
export async function sendChatMessage({ sessionId, content }) {
  const { data } = await axiosInstance.post('/api/chatbot/messages', { sessionId, content })
  return data
}

// 지난 대화 목록 (최신순). [{ sessionId, title, createdAt }]
export async function getChatSessions() {
  const { data } = await axiosInstance.get('/api/chatbot/sessions')
  return data
}

// 지난 대화 하나의 내용 (오래된 순). [{ messageId, role: 'USER' | 'ASSISTANT', content, createdAt }]
export async function getChatMessages(sessionId) {
  const { data } = await axiosInstance.get(`/api/chatbot/sessions/${sessionId}/messages`)
  return data
}
