import { useQuery } from '@tanstack/react-query'
import { getMyCompany } from '../api/companyAPI.js'

// 내 기업 정보 불러오기. useMyCompany()로 부른다
export function useMyCompany() {
  return useQuery({
    queryKey: ['my-company'],
    queryFn: getMyCompany,
    // 기업 정보가 없는 계정(404)은 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}
