import { useQuery } from '@tanstack/react-query'
import { getMyVillage } from '../api/villageAPI.js'

// 내 마을 불러오기. useMyVillage()로 부른다
export function useMyVillage() {
  return useQuery({
    queryKey: ['my-village'],
    queryFn: getMyVillage,
    retry: 1,
  })
}
