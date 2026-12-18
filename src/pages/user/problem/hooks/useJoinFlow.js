import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { submissionSolvePath } from '../../../../constants/paths.js'
import { useFindMySubmission, useStartSubmission } from '../../../../hooks/useSubmission.js'
import { errorMessage } from '../../../../utils/apiError.js'

// 참여하지 못했을 때 보여 줄 기본 문구
const JOIN_FAILED = '참여하지 못했어요. 잠시 후 다시 시도해 주세요.'

// 참여하기 버튼을 눌렀을 때의 동작을 맡는다. 풀이가 있으면 이동하고, 없으면 시작한다
export default function useJoinFlow(problemId) {
  const navigate = useNavigate()

  // 확인 창이 열려 있는지
  const [open, setOpen] = useState(false)

  // 이 문제에 이미 있는 내 풀이 (없으면 null)
  const [mySubmission, setMySubmission] = useState(null)

  // 내 풀이 찾기
  const findMySubmission = useFindMySubmission()

  // 새 풀이 시작하기
  const startSubmission = useStartSubmission()

  // 풀이를 찾는 중이거나 시작하는 중이면 다시 누르지 못하게 한다
  const joining = findMySubmission.isPending || startSubmission.isPending

  // 창 안에 보여 줄 오류 안내. 시작에 실패했을 때만 있다
  const error = startSubmission.isError ? errorMessage(startSubmission.error, JOIN_FAILED) : ''

  // 참여하기 버튼: 내 풀이가 있는지 찾고 확인 창을 연다. 이 단계에서는 풀이를 만들지 않는다
  // 찾지 못해도 창은 연다. 풀이가 있었는데 못 찾은 거라면, 시작할 때 서버가 거절하고 그 안내가 창에 보인다
  const join = () => {
    if (joining) return
    setMySubmission(null)
    findMySubmission.mutate(problemId, {
      // 찾으면 담아 둔다. 못 찾으면(오류) 풀이가 없는 것으로 본다
      onSuccess: (found) => setMySubmission(found),
      // 찾든 못 찾든 확인 창은 연다
      onSettled: () => setOpen(true),
    })
  }

  // 확인 창의 확인: 풀이가 있으면 그 풀이로 이동하고, 없으면 새로 시작해서 이동한다
  const confirm = () => {
    if (joining) return
    if (mySubmission) return navigate(submissionSolvePath(mySubmission.submissionId))

    startSubmission.mutate(Number(problemId), {
      onSuccess: ({ submissionId }) => navigate(submissionSolvePath(submissionId)),
    })
  }

  // 확인 창의 취소: 창을 닫고 오류 안내도 비운다
  const close = () => {
    setOpen(false)
    startSubmission.reset()
  }

  return { open, error, hasSubmission: Boolean(mySubmission), joining, join, confirm, close }
}
