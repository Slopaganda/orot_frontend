import { useState } from 'react'
import { useAnalyzeProblem, useCreateProblem, useMyProblem, usePublishProblem, useUpdateProblem } from '../../../../hooks/useProblems.js'
import { EMPTY_FORM, formatSavedAt, toAnalyzeRequest, toCreateRequest, toForm, toUpdateRequest } from '../utils/problemForm.js'

// 출제 화면의 입력값을 맡는다: 보관, 불러오기, 저장, AI 추천
export default function useProblemForm(problemId) {
  // ① 상태
  // 모든 단계의 입력값
  const [form, setForm] = useState(EMPTY_FORM)

  // 마지막으로 저장한 값. 저장할 때마다 그 시점의 form으로 바꾼다(처음엔 빈 값)
  const [savedForm, setSavedForm] = useState(EMPTY_FORM)

  // 마지막 저장 시각(서버의 updatedAt). 저장한 적이 없으면 undefined
  const [savedAt, setSavedAt] = useState()

  // 입력값을 이미 갖고 있는 문제 번호. 여기서 새로 만들었거나, 불러와서 채운 문제다
  const [loadedId, setLoadedId] = useState()

  // ② 불러오기
  // 주소에 번호가 있는데 입력값이 없으면(새로고침, 다시 들어온 경우) 서버에서 불러온다
  const needsLoad = Boolean(problemId) && loadedId !== problemId
  const problem = useMyProblem(problemId, { enabled: needsLoad })

  // 불러온 값은 한 번만 채운다. 그 뒤에 고친 내용은 덮어쓰지 않는다
  if (needsLoad && problem.data?.status === 'DRAFT') {
    const loaded = toForm(problem.data)
    setForm(loaded)
    setSavedForm(loaded)
    setSavedAt(problem.data.updatedAt)
    setLoadedId(problemId)
  }

  // 입력 화면을 보여 줄 수 없는 이유. 보여 줄 수 있으면 빈 값
  let loadStatus = ''
  if (needsLoad) loadStatus = problem.isError ? 'error' : 'loading'
  // 불러왔는데 임시 저장이 아니면(게시, 마감 등) 고칠 수 없다
  if (needsLoad && problem.data && problem.data.status !== 'DRAFT') loadStatus = 'locked'

  // ③ 입력값 바꾸기
  // 만들기, 수정, 게시, 추천 요청. 보내는 중인지, 실패했는지도 여기서 알 수 있다
  const create = useCreateProblem()
  const update = useUpdateProblem()
  const publishing = usePublishProblem()
  const analyze = useAnalyzeProblem()

  // 입력을 고치면 지난 실패 문구를 지운다. 보내는 중인 요청은 건드리지 않는다
  const clearError = () => {
    for (const mutation of [create, update, publishing, analyze]) {
      if (mutation.isError) mutation.reset()
    }
  }

  // 바뀐 항목만 받아 기존 값에 합친다. 예) change({ title: '새 제목' })
  const change = (patch) => {
    clearError()
    setForm((prev) => ({ ...prev, ...patch }))
  }

  // 게시 설정 중 바뀐 항목만 받아 합친다. 예) changeSettings({ timeLimit: 70 })
  const changeSettings = (patch) => {
    clearError()
    setForm((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }

  // ④ 저장
  // 번호가 있으면 수정, 없으면 새로 만든다.
  // 주소가 아직 /new여도 이미 만들었으면(loadedId) 또 만들지 않는다
  const savedId = problemId ?? loadedId
  const request = savedId ? update : create

  // 저장에 실패했을 때 보여 줄 문구. code가 있는 응답만 서버 문구를 쓴다
  const saveError = request.error
    ? request.error.response?.data?.code
      ? request.error.response.data.message
      : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'
    : ''

  // 저장하지 않은 내용이 있는지. form과 savedForm을 비교해 다르면 true
  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm)

  // 헤더에 보여 줄 저장 상태
  let saveText = savedAt ? `마지막 저장 · ${formatSavedAt(savedAt)}` : '저장 전'
  if (request.isPending) saveText = '저장 중'

  // 지금 값을 서버에 저장하고 문제 번호를 돌려준다. 실패 문구는 saveError로 보여 준다
  const save = async () => {
    try {
      const data = savedId
        ? await update.mutateAsync({ problemId: savedId, body: toUpdateRequest(form) })
        : await create.mutateAsync(toCreateRequest(form))

      setSavedForm(form)
      setSavedAt(data.updatedAt)
      setLoadedId(String(data.problemId))
      return data.problemId
    } catch {
      return null
    }
  }

  // 게시: 지금 값을 함께 보내 저장하고 게시한다. 성공하면 true
  const publishError = publishing.error
    ? publishing.error.response?.data?.code
      ? publishing.error.response.data.message
      : '게시하지 못했어요. 잠시 후 다시 시도해 주세요.'
    : ''

  const publish = async () => {
    try {
      await publishing.mutateAsync({ problemId, body: toUpdateRequest(form) })
      setSavedForm(form)
      return true
    } catch {
      return false
    }
  }

  // ⑤ AI 추천
  // 제목, 상황, 요구사항이 모두 있어야 받을 수 있다(서버 규칙)
  const canAnalyze = [form.title, form.situation, form.requirement].every((text) => text.trim())

  // 추천에 실패했을 때 보여 줄 문구. code가 있는 응답만 서버 문구를 쓴다
  const analyzeError = analyze.error
    ? analyze.error.response?.data?.code
      ? analyze.error.response.data.message
      : '추천을 받지 못했어요. 직접 골라 주세요.'
    : ''

  // 지금 입력값으로 분야·태그를 추천받아 채운다. 실패하면 기존 값은 그대로 두고 analyzeError로 알린다
  const recommend = () => {
    if (!canAnalyze) return analyze.reset()

    analyze.mutate(toAnalyzeRequest(form), {
      onSuccess: ({ fieldNames, tags }) => setForm((prev) => ({ ...prev, fieldNames, tags })),
    })
  }

  // ⑥ 화면에서 쓸 것
  return {
    form,
    change,
    changeSettings,
    clearError,
    save,
    publish,
    publishing: publishing.isPending,
    publishError,
    loadStatus,
    // 서버가 code와 함께 알려 준 실패 이유(없는 문제, 남의 문제 등)
    loadError: problem.error?.response?.data?.code ? problem.error.response.data.message : '',
    reload: problem.refetch,
    saving: request.isPending,
    saveError,
    saveText,
    isDirty,
    canSave: form.title.trim().length > 0,
    recommend,
    canAnalyze,
    analyzing: analyze.isPending,
    analyzeError,
  }
}
