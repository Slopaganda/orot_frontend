import { Link } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import Message from '../../../../components/ui/Message.jsx'
import { PATH } from '../../../../constants/paths.js'
import { errorCode } from '../../../../utils/apiError.js'

// 불러오지 못했을 때의 안내. 승인 전 기업과 없는 인재는 다시 불러와도 같아서 버튼을 두지 않는다
// - query: useQuery의 결과, label: 불러오려던 것의 이름(을/를까지 적는다)
export default function TalentError({ query, label }) {
  if (errorCode(query.error) === 'HEADHUNT_COMPANY_NOT_APPROVED') {
    return (
      <Message>
        <p className="text-base font-extrabold text-ink">승인된 기업만 이용할 수 있어요</p>
        <p>기업 인증을 마치면 인재를 보고 제안을 보낼 수 있어요.</p>
        <Button as={Link} to={PATH.CORP_INFO} variant="outline">
          기업 관리로 가기
        </Button>
      </Message>
    )
  }

  if (query.error.response?.status === 404) {
    return (
      <Message>
        <p className="text-base font-extrabold text-ink">지금은 볼 수 없어요</p>
        <p>구직자가 제안 받기를 껐거나 풀이를 숨겼을 수 있어요.</p>
      </Message>
    )
  }

  return (
    <Message>
      <p>{label} 불러오지 못했어요.</p>
      <Button variant="outline" onClick={() => query.refetch()}>
        다시 불러오기
      </Button>
    </Message>
  )
}
