import axiosInstance from './axiosInstance.js'

// GET: 내 기업 정보 불러오기. { companyName, businessNumber, joinedAt, updatedAt, industry, introduction, imageUrl, verificationStatus }를 돌려준다
export async function getMyCompany() {
  const { data } = await axiosInstance.get('/api/companies/me')
  return data
}

// PUT: 내 기업 정보 저장. body는 { industry, introduction }이고, 조회와 같은 모양을 돌려준다
export async function updateMyCompany(body) {
  const { data } = await axiosInstance.put('/api/companies/me', body)
  return data
}
