import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteMyCompanyImage,
  getMyCompany,
  updateMyCompany,
  updateMyCompanyImage,
} from '../api/companyAPI.js'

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
      void queryClient.invalidateQueries({ queryKey: ['my-company'] })
    },
  })
}

// 대표 이미지 올리기·바꾸기. mutate(file)로 부른다
export function useUpdateMyCompanyImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateMyCompanyImage,
    // 저장할 때처럼 다시 조회한다. 끝날 때까지 기다리지 않는다
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-company'] })
    },
  })
}

// 대표 이미지를 지워 기본 이미지로 되돌리기. mutate()로 부른다
export function useDeleteMyCompanyImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMyCompanyImage,
    // 응답 내용이 없어서 다시 조회해야 바뀐 값을 알 수 있다
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-company'] })
    },
  })
}
