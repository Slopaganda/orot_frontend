import axiosInstance from '../axios/axiosInstance.js'

// GET: 내 프로필 불러오기. 성공하면 { email, nickname, createdAt, updatedAt }을 돌려준다
// createdAt은 가입 일시, updatedAt은 마지막 수정 시각이고 '2026-12-15T10:10:00' 모양이다
export async function getMyProfile() {
  const { data } = await axiosInstance.get('/api/users/me')
  return data
}

// GET: 닉네임 중복 검사. 성공하면 { available }을 돌려준다. 지금 내 닉네임이면 true
export async function checkNickname({ nickname }) {
  const { data } = await axiosInstance.get('/api/users/nickname-check', { params: { nickname } })
  return data
}

// PATCH: 내 프로필 저장. 성공하면 바뀐 { email, nickname, createdAt, updatedAt }을 돌려준다
export async function updateMyProfile({ nickname }) {
  const { data } = await axiosInstance.patch('/api/users/me', { nickname })
  return data
}

// GET: 내 이메일 전달 내역. params는 { type, page, size }. type은 'OFFER'·'PROBLEM'이고 보내지 않으면 전체
// 성공하면 { items, page, size, totalElements, totalPages }를 돌려준다.
// items는 최신순이고 { type, companyName, title, sentAt, offerId, submissionId } 모양이다
export async function getEmailTransfers(params) {
  const { data } = await axiosInstance.get('/api/users/me/email-transfers', { params })
  return data
}

// GET: 내 이메일 제공 동의 상태 불러오기. 성공하면 { agreed, agreedAt }을 돌려준다
// agreedAt은 '2026-12-15T10:10:00' 모양이고, 동의하지 않았으면 null
export async function getMyEmailConsent() {
  const { data } = await axiosInstance.get('/api/users/me/email-consent')
  return data
}

// PATCH: 이메일 제공 동의 바꾸기. agreed가 false면 철회, true면 다시 동의. 성공하면 바뀐 { agreed, agreedAt }을 돌려준다
export async function updateMyEmailConsent({ agreed }) {
  // 15초 안에 응답이 없으면 실패로 끝낸다. 응답을 끝없이 기다리면 철회 확인 창을 닫을 수 없다
  const { data } = await axiosInstance.patch('/api/users/me/email-consent', { agreed }, { timeout: 15000 })
  return data
}
