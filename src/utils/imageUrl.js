// 사진 경로 앞에 백엔드 주소를 붙인다
export function toImageUrl(path) {
  if (!path?.startsWith('/')) return path
  return `${import.meta.env.VITE_API_BASE_URL ?? ''}${path}`
}
