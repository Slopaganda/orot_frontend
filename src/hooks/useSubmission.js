import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelSubmission,
  checkPrivacy,
  deleteAttachment,
  downloadAttachment,
  getMySubmissions,
  getSubmission,
  getSubmissionDetail,
  getSubmissionEvaluation,
  saveSubmission,
  startSubmission,
  submitSubmission,
  uploadAttachment,
} from '../api/submissionAPI.js'
import useAuthStore from '../stores/authStore.js'
import { saveBlob } from '../utils/download.js'
import { currentMemberId, memberIdFromToken } from '../utils/practiceDraft.js'

// 풀이 API의 react-query 훅. 첨부를 올리거나 지우면 캐시의 첨부 목록을 바로 고친다
const submissionKey = (submissionId) => ['submission', String(submissionId)]

export function useSubmission(submissionId) {
  return useQuery({
    queryKey: submissionKey(submissionId),
    queryFn: () => getSubmission(submissionId),
    enabled: Boolean(submissionId),
    retry: false,
    refetchOnWindowFocus: false,
    gcTime: 0,
  })
}

// 없는 풀이(404)는 다시 불러도 같아서 재시도하지 않는다
const retryUnlessNotFound = (count, error) => error.response?.status !== 404 && count < 1

// 평가가 끝났는지 다시 물어보는 간격
const EVALUATION_POLL_MS = 10_000

// 풀이 결과 화면의 상세. AI 평가 중이면 끝날 때까지 다시 물어본다
export function useSubmissionDetail(submissionId) {
  return useQuery({
    queryKey: ['submission-detail', String(submissionId)],
    queryFn: () => getSubmissionDetail(submissionId),
    enabled: submissionId !== undefined, // 풀이 번호가 없는 마이페이지 목록에서는 부르지 않는다
    retry: retryUnlessNotFound,
    refetchInterval: ({ state }) =>
      state.data?.status === 'EVALUATING' && state.error?.response?.status !== 404 ? EVALUATION_POLL_MS : false,
  })
}

// 내 풀이의 AI 평가 결과. 평가가 끝난 풀이(PASSED, FAILED)에서만 부른다
export function useSubmissionEvaluation(submissionId) {
  return useQuery({
    queryKey: ['submission-evaluation', String(submissionId)],
    queryFn: () => getSubmissionEvaluation(submissionId),
    retry: retryUnlessNotFound,
  })
}

// 쓰다 멈춘 풀이를 모두 불러온다. 서버가 한 번에 100개까지만 주므로 마지막 쪽까지 이어서 받는다
async function getAllDrafts() {
  const first = await getMySubmissions({ status: 'DRAFT', size: 100 })
  const items = [...first.items]
  for (let page = 1; page < first.totalPages; page++) {
    const next = await getMySubmissions({ status: 'DRAFT', page, size: 100 })
    items.push(...next.items)
  }
  return { items, serverOffset: first.serverOffset }
}

// 쓰다 멈춘 내 풀이. 마감이 지난 것은 빼고, 마감이 가까운 순서로 { drafts, serverOffset }을 돌려준다
export function useDraftSubmissions({ enabled }) {
  // 캐시 이름에 회원 번호를 넣어, 다른 탭에서 계정을 바꿔도 앞사람 풀이가 보이지 않게 한다
  const memberId = useAuthStore((state) => memberIdFromToken(state.accessToken))

  return useQuery({
    queryKey: ['submissions', 'draft', memberId],
    queryFn: async () => {
      const result = await getAllDrafts()
      // 받는 사이 토큰이 다른 회원 것으로 바뀌었으면, 그 회원의 풀이를 앞사람 이름으로 보관하지 않는다
      if (currentMemberId() !== memberId) throw new Error('불러오는 사이 로그인한 회원이 바뀌었어요.')
      return result
    },
    enabled,
    retry: false,
    // 403이어도 위로 던지지 않고 메인 안에서 '불러오지 못했어요'로 보여 준다. 메인 틀에는 403 안내 그물이 없어 던지면 화면 전체가 사라진다
    throwOnError: false,
    gcTime: 0, // 메인을 떠나면 목록을 버린다. 풀이를 끝내고 돌아왔을 때 예전 목록이 보이지 않게 한다
    select: ({ items, serverOffset }) => ({
      drafts: items.filter((item) => !item.expired).sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt)),
      serverOffset,
    }),
  })
}

export function useStartSubmission() {
  return useMutation({ mutationFn: startSubmission })
}

// 이 문제에 취소하지 않은 내 풀이를 찾는다. 있으면 그 풀이를, 없으면 null을 돌려준다.
export function useFindMySubmission() {
  return useMutation({
    mutationFn: async (problemId) => {
      const { items } = await getMySubmissions({ problemId, size: 20 })
      return items.find((item) => item.status !== 'CANCELED') ?? null
    },
  })
}

export function useSaveSubmission() {
  return useMutation({
    mutationFn: ({ submissionId, body }) => saveSubmission(submissionId, body),
  })
}

export function useSubmitSubmission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ submissionId, body }) => submitSubmission(submissionId, body),
    onSuccess: (_, { submissionId }) => {
      queryClient.invalidateQueries({ queryKey: submissionKey(submissionId) })
    },
  })
}

export function useCancelSubmission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelSubmission,
    onSuccess: async (_, submissionId) => {
      // 취소 전에 시작한 조회가 늦게 끝나 취소 상태를 덮어쓰지 않게 한다
      await queryClient.cancelQueries({ queryKey: submissionKey(submissionId) })
      queryClient.setQueryData(submissionKey(submissionId), (old) =>
        old && { ...old, submission: { ...old.submission, status: 'CANCELED' } },
      )
      queryClient.invalidateQueries({ queryKey: ['submission-detail', String(submissionId)] })
      queryClient.invalidateQueries({ queryKey: ['submissions'] })
    },
  })
}

export function usePrivacyCheck() {
  return useMutation({ mutationFn: checkPrivacy })
}

export function useUploadAttachment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ submissionId, file, onProgress, signal }) => uploadAttachment(submissionId, file, { onProgress, signal }),
    onSuccess: (attachment, { submissionId }) =>
      queryClient.setQueryData(submissionKey(submissionId), (old) =>
        old && {
          ...old,
          submission: {
            ...old.submission,
            attachments: [
              ...old.submission.attachments.filter((file) => file.attachmentId !== attachment.attachmentId),
              attachment,
            ],
          },
        },
      ),
  })
}

// 내 풀이의 첨부 파일 받기. mutate({ submissionId, attachmentId, fileName })로 부른다
export function useDownloadAttachment() {
  return useMutation({
    mutationFn: async ({ submissionId, attachmentId, fileName }) =>
      saveBlob(await downloadAttachment(submissionId, attachmentId), fileName),
  })
}

export function useDeleteAttachment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ submissionId, attachmentId }) => deleteAttachment(submissionId, attachmentId),
    onSuccess: (_, { submissionId, attachmentId }) =>
      queryClient.setQueryData(submissionKey(submissionId), (old) =>
        old && {
          ...old,
          submission: {
            ...old.submission,
            attachments: old.submission.attachments.filter((file) => file.attachmentId !== attachmentId),
          },
        },
      ),
  })
}
