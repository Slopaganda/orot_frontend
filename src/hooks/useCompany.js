import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMyCompany, updateMyCompany } from '../api/companyAPI.js'

// 내 기업 정보 불러오기. useMyCompany()로 부른다
export function useMyCompany() {
  return useQuery({
    queryKey: ['my-company'],
    queryFn: getMyCompany,
    // 기업 정보가 없는 계정(404)은 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 내 기업 정보 저장하기. mutate({ industry, introduction })로 부른다
export function useUpdateMyCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateMyCompany,
    // 저장에 성공하면 기업 정보를 다시 조회하게 한다. 끝날 때까지 기다리지 않는다
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-company'] })
    },
  })
}
