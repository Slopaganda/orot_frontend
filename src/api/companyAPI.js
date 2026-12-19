import axiosInstance from '../axios/axiosInstance.js'

// GET: 내 기업 정보 불러오기. { companyName, businessNumber, joinedAt, updatedAt, industry, introduction, imageUrl, verificationStatus, processedReason }를 돌려준다
export async function getMyCompany() {
  const { data } = await axiosInstance.get('/api/companies/me')
  return data
}

// PUT: 내 기업 정보 저장. body는 { industry, introduction }이고, 조회와 같은 모양을 돌려준다
export async function updateMyCompany(body) {
  const { data } = await axiosInstance.put('/api/companies/me', body)
  return data
}

// PUT: 대표 이미지 올리기·바꾸기. file은 jpg, jpeg, png, webp이고 10MB 이하. 조회와 같은 모양을 돌려준다
export async function updateMyCompanyImage(file) {
  const formData = new FormData()
  formData.append('file', file)

  // Content-Type을 지정하지 않으면 공통 설정(json) 때문에 파일이 JSON으로 바뀐다
  const { data } = await axiosInstance.put('/api/companies/me/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

// DELETE: 대표 이미지를 지워 기본 이미지로 되돌린다. 돌려주는 내용은 없다(204)
export async function deleteMyCompanyImage() {
  await axiosInstance.delete('/api/companies/me/image')
}
