import axiosInstance from '../axios/axiosInstance.js'

// GET: 출제한 문제 목록 최신순 불러오기. { items, page, size, totalElements, totalPages }를 돌려준다
export async function getMyProblems(params) {
  const { data } = await axiosInstance.get('/api/problems/me', { params })
  return data
}
