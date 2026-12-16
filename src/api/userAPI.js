import axiosInstance from '../axios/axiosInstance.js'

// GET: 내 프로필 불러오기. 성공하면 { email, nickname }을 돌려준다
export async function getMyProfile() {
  const { data } = await axiosInstance.get('/api/users/me')
  return data
}

// GET: 닉네임 중복 검사. 성공하면 { available }을 돌려준다. 지금 내 닉네임이면 true
export async function checkNickname({ nickname }) {
  const { data } = await axiosInstance.get('/api/users/nickname-check', { params: { nickname } })
  return data
}

// PATCH: 내 프로필 저장. 성공하면 바뀐 { email, nickname }을 돌려준다
export async function updateMyProfile({ nickname }) {
  const { data } = await axiosInstance.patch('/api/users/me', { nickname })
  return data
}
