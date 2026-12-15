const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[^\n\r\u0085\u2028\u2029]{8,}$/u
const MAX_PASSWORD_BYTES = 72

// 비밀번호가 올바르면 null, 아니면 이유를 돌려준다 (서버의 가입 규칙과 같음)
export function getPasswordError(password) {
  // 서버는 글자 수가 아니라 바이트(영문/숫자 1, 한글 3) 기준으로 72까지만 받음
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return '비밀번호가 너무 길어요. 영문·숫자는 72자, 한글은 24자 이내로 입력해 주세요.'
  }

  if (!PASSWORD_PATTERN.test(password)) return '비밀번호는 영문과 숫자를 포함해 8자 이상이어야 해요.'

  return null
}
