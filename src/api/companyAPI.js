import axiosInstance from './axiosInstance.js'

// GET: 내 기업 정보 불러오기. { companyName, businessNumber, joinedAt, industry, introduction, imageUrl, verificationStatus }를 돌려준다
export async function getMyCompany() {
  const { data } = await axiosInstance.get('/api/companies/me')
  return data
}
