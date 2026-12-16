import axiosInstance from '../axios/axiosInstance.js'

// 인증번호를 메일로 보낸다. 성공하면 { expiresInSeconds }를 돌려준다.
export async function sendEmailCode({ email }) {
  const { data } = await axiosInstance.post('/api/auth/email/verification-codes', { email })
  return data
}

// 인증번호를 확인한다. 성공하면 가입에 쓸 { emailToken }을 돌려준다.
export async function verifyEmailCode({ email, code }) {
  const { data } = await axiosInstance.post('/api/auth/email/verify', { email, code })
  return data
}

// 중복 확인. type은 'EMAIL' | 'NICKNAME' | 'BUSINESS_NUMBER', 성공하면 { available }을 돌려준다.
export async function checkDuplicate({ type, value }) {
  const { data } = await axiosInstance.post('/api/auth/duplicates', { type, value })
  return data
}

// 일반유저 회원가입이 성공하면 만들어진 회원 ID를 돌려준다.
export async function signupUser({ email, nickname, password, emailToken }) {
  const { data } = await axiosInstance.post('/api/auth/signup/user', { email, nickname, password, emailToken })
  return data
}

// 기업유저 회원가입이 성공하면 만들어진 회원 ID를 돌려준다.
export async function signupCompany({ email, password, companyName, businessNumber, emailToken }) {
  const { data } = await axiosInstance.post('/api/auth/signup/company', {
    email,
    password,
    companyName,
    businessNumber,
    emailToken,
  })
  return data
}
