// 서버가 접근 권한이 없다고(403 ACCESS_DENIED) 에러를 던졌는지 판단
export function isForbidden(error) {
  return error?.response?.data?.code === 'ACCESS_DENIED'
}

// 서버가 error 응답에 담아 준 code. 없으면(500, 응답 없음 등) undefined
export const errorCode = (error) => error?.response?.data?.code

// 사람에게 보여 줄 실패 문구. code가 있는 응답은 서버 문구를, 없으면 fallback을 쓴다
export const errorMessage = (error, fallback) => (errorCode(error) ? error.response.data.message : fallback)
