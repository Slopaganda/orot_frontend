import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelSubmission,
  checkPrivacy,
  deleteAttachment,
  getMySubmissions,
  getSubmission,
  saveSubmission,
  startSubmission,
  submitSubmission,
  uploadAttachment,
} from '../api/submissionAPI.js'

// 풀이 API의 react-query 훅. 첨부를 올리거나 지우면 캐시의 첨부 목록을 바로 고친다
const submissionKey = (submissionId) => ['submission', String(submissionId)]

// 쓰다 멈춘 풀이 목록의 캐시 이름. 제출하거나 취소하면 지워서, 끝낸 풀이가 메인에 남지 않게 한다
const DRAFTS_KEY = ['submissions', 'draft']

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

// 쓰다 멈춘 내 풀이. 마감이 지난 것은 빼고, 마감이 가까운 순서로 돌려준다
export function useDraftSubmissions({ enabled }) {
  return useQuery({
    queryKey: DRAFTS_KEY,
    queryFn: () => getMySubmissions({ status: 'DRAFT', size: 100 }),
    enabled,
    retry: false,
    select: ({ items }) => items.filter((item) => !item.expired).sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt)),
  })
}

export function useStartSubmission() {
  return useMutation({ mutationFn: startSubmission })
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
      queryClient.removeQueries({ queryKey: DRAFTS_KEY })
    },
  })
}

export function useCancelSubmission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelSubmission,
    onSuccess: (_, submissionId) => {
      queryClient.removeQueries({ queryKey: submissionKey(submissionId) })
      queryClient.removeQueries({ queryKey: DRAFTS_KEY })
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
