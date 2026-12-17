import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAdminCompanies, processAdminCompany } from '../api/adminAPI.js'

// 인증 상태별 기업 목록. useAdminCompanies('PENDING')처럼 부른다
export function useAdminCompanies(status) {
  return useQuery({
    queryKey: ['admin', 'companies', status],
    queryFn: () => getAdminCompanies(status),
  })
}

// 기업 승인, 반려. mutate({ companyId, status, reason })로 부른다
export function useProcessCompany() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: processAdminCompany,
    // 실패해도(이미 처리 됨) 목록을 다시 받는다. 다 받을 때까지 버튼을 잠가 두려고 Promise를 돌려줌
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin', 'companies'] }),
  })
}
