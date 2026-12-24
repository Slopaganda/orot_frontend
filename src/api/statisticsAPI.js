import axiosInstance from '../axios/axiosInstance.js'

const BASE = '/api/users/me/statistics'

export async function getMyStatistics() {
  const { data } = await axiosInstance.get(BASE)
  return data
}

export async function getMyStatisticsHistory(period) {
  const { data } = await axiosInstance.get(`${BASE}/history`, { params: { period } })
  return data
}

export async function getMyGrowthSummary() {
  const { data } = await axiosInstance.get(`${BASE}/growth-summary`)
  return data
}

export async function generateMyGrowthSummary() {
  const { data } = await axiosInstance.post(`${BASE}/growth-summary`)
  return data
}
