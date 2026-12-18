import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMySubmissions } from '../api/submissionAPI.js'
import { submissionSolvePath } from '../constants/paths.js'
import { useStartSubmission } from './useSubmission.js'
import { errorMessage } from '../utils/apiError.js'

// 참여 버튼의 동작. 이미 참여한 풀이가 있으면 그 풀이로, 없으면 새로 만들어 풀이 화면으로 간다
export default function useJoinProblem(problemId) {
  const navigate = useNavigate()
  const startSubmission = useStartSubmission()
  const [joining, setJoining] = useState(false)
  const joiningRef = useRef(false)
  const [joinError, setJoinError] = useState('')

  const join = async () => {
    if (joiningRef.current) return
    joiningRef.current = true
    setJoining(true)
    setJoinError('')
    try {
      const { items } = await getMySubmissions({ problemId, size: 20 })
      const mine = items.find((item) => item.status !== 'CANCELED')
      const submissionId = mine
        ? mine.submissionId
        : (await startSubmission.mutateAsync(Number(problemId))).submissionId
      navigate(submissionSolvePath(submissionId))
    } catch (error) {
      setJoinError(errorMessage(error, '참여하지 못했어요. 잠시 후 다시 시도해 주세요.'))
    } finally {
      joiningRef.current = false
      setJoining(false)
    }
  }

  return { join, joining, joinError }
}
