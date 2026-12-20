// 파일 크기를 화면용 글자로 바꾼다. 예) '1.1MB', '320KB'
export function formatFileSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`
  return `${Math.max(1, Math.round(bytes / 1024))}KB`
}
