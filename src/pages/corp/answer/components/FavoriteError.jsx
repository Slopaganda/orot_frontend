import { CircleAlert } from 'lucide-react'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { errorCode } from '../../../../utils/apiError.js'

const ERROR_MESSAGES = {
  FAVORITE_COMPANY_NOT_APPROVED: '승인된 기업만 관심 풀이를 담을 수 있어요. 기업 정보에서 인증 상태를 확인해 주세요.',
  PROBLEM_NOT_FOUND: '문제를 찾을 수 없어요.',
  SUBMISSION_NOT_FOUND: '답안을 찾을 수 없어요.',
}

// 관심 풀이를 담거나 빼지 못했을 때의 안내. toggle은 useToggleFavorite()의 결과다
export default function FavoriteError({ toggle }) {
  if (!toggle.isError) return null

  return (
    <NoticeBox role="alert" tone="error" icon={CircleAlert} className="mt-3">
      {ERROR_MESSAGES[errorCode(toggle.error)] ?? '관심 풀이를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.'}
    </NoticeBox>
  )
}
