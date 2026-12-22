// 받은 파일(Blob)을 fileName으로 내려받게 한다
export function saveBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

// 파일로 받으려던 요청이 실패하면 오류 본문도 Blob이라, { code, message }로 읽어 둔 뒤 다시 던진다
export async function rethrowBlobError(error) {
  const body = error.response?.data
  if (body instanceof Blob) {
    try {
      error.response.data = JSON.parse(await body.text())
    } catch {
      error.response.data = null
    }
  }
  throw error
}
