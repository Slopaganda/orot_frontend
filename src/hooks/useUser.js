import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  checkNickname,
  getEmailTransfers,
  getMyEmailConsent,
  getMyProfile,
  updateMyEmailConsent,
  updateMyProfile,
} from '../api/userAPI.js'
import { getMySubmissions } from '../api/submissionAPI.js'

// 내 프로필(이메일, 닉네임) 불러오기. useMyProfile()로 부른다
export function useMyProfile() {
  return useQuery({
    queryKey: ['my-profile'],
    queryFn: getMyProfile,
    // 참여자 정보가 없는 계정(404)은 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 닉네임 중복 검사. 버튼을 눌렀을 때만 보내므로 useMutation으로 둔다. mutate({ nickname })로 부른다
export function useCheckNickname() {
  return useMutation({ mutationFn: checkNickname })
}

// 내 프로필 저장하기. mutate({ nickname })로 부른다
export function useUpdateMyProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateMyProfile,
    // 저장에 성공하면 받은 프로필로 캐시를 먼저 바꾸고, 다시 조회하게 한다. 끝날 때까지 기다리지 않는다
    // 다시 조회가 실패해도 화면은 저장된 닉네임을 기준으로 남는다
    // 단, 늦게 도착한 응답이 지금 화면을 뒤집지 않게 아래 경우에는 캐시를 바꾸지 않고 다시 조회만 한다
    // - 그사이 조회가 404로 끝났을 때: 확인한 '프로필 없음'을 지우지 않는다
    // - 캐시의 이메일이 응답과 다를 때: 그사이 다른 계정의 프로필이 들어와 있다
    // 그 밖의 조회 실패(500 등)는 받아 둔 프로필이 그대로 쓰이므로 저장 응답으로 바꾼다
    onSuccess: (savedProfile) => {
      const current = queryClient.getQueryState(['my-profile'])
      const isSameAccount = current?.data?.email === savedProfile.email
      const isNotFound = current?.error?.response?.status === 404
      if (isSameAccount && !isNotFound) {
        queryClient.setQueryData(['my-profile'], savedProfile)
      }
      queryClient.invalidateQueries({ queryKey: ['my-profile'] })
    },
  })
}

// 이메일 제공 동의 상태의 캐시 이름. 계정(이메일)마다 따로 둬서, 다른 계정으로 바뀌어도 앞 계정의 동의 상태가 보이지 않게 한다
const emailConsentKey = (email) => ['my-email-consent', email]

// 내 이메일 제공 동의 상태 불러오기. useMyEmailConsent(email)로 부른다
// - email: 지금 계정의 이메일(내 프로필에서 받은 값). 없으면 부르지 않는다
export function useMyEmailConsent(email) {
  return useQuery({
    queryKey: emailConsentKey(email),
    queryFn: getMyEmailConsent,
    enabled: Boolean(email),
    // 참여자 정보가 없는 계정(404)은 다시 불러도 같아서 재시도하지 않는다
    retry: (count, error) => error.response?.status !== 404 && count < 1,
  })
}

// 이메일 제공 동의 철회·다시 동의하기. mutate({ agreed })로 부른다
// - email: 지금 계정의 이메일. 응답을 이 계정의 캐시에만 넣는다
export function useUpdateMyEmailConsent(email) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateMyEmailConsent,
    // 인터넷이 끊겨도 요청을 대기시키지 않고 바로 실패로 끝낸다. 대기 중이면 철회 확인 창을 닫을 수 없다
    networkMode: 'always',
    // 받은 상태로 화면을 바로 바꾼다
    onSuccess: (consent) => {
      queryClient.setQueryData(emailConsentKey(email), consent)
    },
    // 성공이든 실패든 끝나면 서버의 실제 상태를 다시 불러온다. 저장은 됐는데 응답만 사라진 경우에도 화면이 실제와 맞아진다
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: emailConsentKey(email) })
    },
  })
}

// 내 실무 풀이 내역. useMySolutions({ status, keyword, field, page, size })로 부른다
export function useMySolutions({ status, keyword, field, page, size } = {}) {
  // 서버가 status=PASSED,FAILED처럼 쉼표로 이은 값을 받으므로 배열은 이어서 보낸다
  const statusParam = Array.isArray(status) ? status.join(',') : status

  return useQuery({
    queryKey: ['my-solutions', statusParam, keyword, field, page, size],
    queryFn: () => getMySubmissions({ status: statusParam, keyword, field, page, size }),
    // 검색 조건이나 페이지를 바꾸는 동안 이전 목록을 그대로 보여 준다
    placeholderData: keepPreviousData,
    retry: 1,
  })
}

// 내 이메일 전달 내역. useEmailTransfers({ type, page, size })로 부른다
export function useEmailTransfers(params) {
  return useQuery({
    queryKey: ['email-transfers', params],
    queryFn: () => getEmailTransfers(params),
    // 종류나 페이지를 바꾸는 동안 이전 목록을 그대로 보여 준다
    placeholderData: keepPreviousData,
    retry: 1,
  })
}
