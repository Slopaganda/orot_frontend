import { useQuery } from '@tanstack/react-query'
import { getMyProblems } from '../api/problemManageAPI.js'

// 출제한 문제 목록 불러오기. useMyProblems({ status, page, size })로 부른다
export function useMyProblems(params) {
  return useQuery({
    queryKey: ['my-problems', params],
    queryFn: () => getMyProblems(params),
    retry: 1,
  })
}
