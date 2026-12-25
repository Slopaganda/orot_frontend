import axiosInstance from '../axios/axiosInstance.js'

// 간편 로그인을 시작하는 주소. 서비스의 로그인 화면으로 넘어가야 해서 axios가 아니라 링크로 연다
export const getSocialLoginUrl = (providerId) =>
  `${import.meta.env.VITE_API_BASE_URL ?? ''}/api/auth/oauth2/authorize/${providerId}`

// 진행 중인 소셜 가입 정보. { provider, email, nextStep }을 돌려준다
// nextStep은 'VERIFY_EMAIL'(이메일 인증) | 'SIGNUP'(가입) | 'LINK'(기존 계정에 연결)
export async function getSocialSignup() {
  const { data } = await axiosInstance.get('/api/auth/social/signup')
  return data
}

// 가입하거나 연결할 이메일로 인증번호를 보낸다. 성공하면 { expiresInSeconds }를 돌려준다
export async function sendSocialEmailCode({ email }) {
  const { data } = await axiosInstance.post('/api/auth/social/email/verification-codes', { email })
  return data
}

// 인증번호를 확인한다. 성공하면 다음 단계가 담긴 소셜 가입 정보를 돌려준다
export async function verifySocialEmailCode({ email, code }) {
  const { data } = await axiosInstance.post('/api/auth/social/email/verify', { email, code })
  return data
}

// 새 회원으로 가입하고 로그인한다. 로그인과 같은 { accessToken, role }을 돌려준다
export async function signupSocial({ nickname }) {
  const { data } = await axiosInstance.post('/api/auth/social/signup', { nickname })
  return data
}

// 같은 이메일의 기존 회원에 연결하고 로그인한다. 로그인과 같은 { accessToken, role }을 돌려준다
export async function linkSocial() {
  const { data } = await axiosInstance.post('/api/auth/social/link')
  return data
}
