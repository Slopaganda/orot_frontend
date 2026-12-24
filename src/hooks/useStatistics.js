import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  generateMyGrowthSummary,
  getMyGrowthSummary,
  getMyStatistics,
  getMyStatisticsHistory,
} from '../api/statisticsAPI.js'
import useAuthStore from '../stores/authStore.js'
import { getTokenSubject } from '../utils/jwt.js'

function useStatisticsKey() {
  const token = useAuthStore((state) => state.accessToken)
  return ['my-statistics', getTokenSubject(token)]
}

export function useMyStatistics() {
  const key = useStatisticsKey()
  return useQuery({ queryKey: [...key, 'current'], queryFn: getMyStatistics, retry: 1 })
}

export function useMyStatisticsHistory(period) {
  const key = useStatisticsKey()
  return useQuery({
    queryKey: [...key, 'history', period],
    queryFn: () => getMyStatisticsHistory(period),
    retry: 1,
  })
}

export function useMyGrowthSummary() {
  const key = useStatisticsKey()
  return useQuery({
    queryKey: [...key, 'growth-summary'],
    queryFn: getMyGrowthSummary,
    retry: 1,
    // 한국 시간 자정이 지나면 일일 제한 상태를 다시 확인한다.
    refetchInterval: (query) => {
      const next = query.state.data?.nextAvailableAt
      return next ? Math.max(1000, Date.parse(`${next}+09:00`) - Date.now() + 1000) : false
    },
  })
}

export function useGenerateMyGrowthSummary() {
  const key = useStatisticsKey()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: generateMyGrowthSummary,
    retry: false,
    onMutate: () => ({ queryKey: [...key, 'growth-summary'] }),
    onSuccess: (data, _variables, context) => queryClient.setQueryData(context.queryKey, data),
    onSettled: (_data, _error, _variables, context) => queryClient.invalidateQueries({ queryKey: context.queryKey }),
  })
}
