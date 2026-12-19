// 로그인 토큰에서 회원 번호(sub)를 꺼낸다. 읽을 수 없으면 null
// 서명은 서버가 확인하므로 여기서는 내용만 읽는다
export function getTokenSubject(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload)).sub ?? null
  } catch {
    return null
  }
}
