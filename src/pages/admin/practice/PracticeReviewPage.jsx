import { Link, useParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { useAdminPracticeProblem } from '../../../hooks/useAdmin.js'
import ReviewForm from './components/ReviewForm.jsx'

// 연습 문제 검토·수정 (ADMIN-003)
export default function PracticeReviewPage() {
  const { practiceProblemId } = useParams()
  const { data, error, isPending, refetch } = useAdminPracticeProblem(Number(practiceProblemId))

  // 받아 둔 내용이 있으면 다시 받기에 실패해도 양식을 남겨, 고치던 글이 사라지지 않게 한다
  if (data) return <ReviewForm key={data.practiceProblemId} problem={data} />

  // 숫자가 아닌 주소는 서버에 묻지 않는다
  if (!Number.isInteger(Number(practiceProblemId)) || error?.response?.status === 404) {
    return (
      <Message>
        연습 문제를 찾을 수 없어요.
        <Link to={PATH.ADMIN_PRACTICE} className="font-bold text-ink underline">
          목록으로
        </Link>
      </Message>
    )
  }

  if (isPending) return <Message>불러오는 중이에요.</Message>

  return (
    <Message>
      연습 문제를 불러오지 못했어요.
      <Button variant="outline" onClick={() => refetch()}>
        다시 불러오기
      </Button>
    </Message>
  )
}
