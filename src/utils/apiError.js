// 서버가 접근 권한이 없다고(403 ACCESS_DENIED) 에러를 던졌는지 판단
export function isForbidden(error) {
  return error?.response?.data?.code === 'ACCESS_DENIED'
}
