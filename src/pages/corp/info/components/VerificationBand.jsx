import { CircleAlert, CircleCheck, CircleX, Clock } from 'lucide-react'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'

// 인증 상태마다 보여 줄 색, 아이콘, 문구
const BANDS = {
  NOT_REQUESTED: { tone: 'notice', icon: CircleAlert, text: '필수 항목을 저장하면 인증이 신청됩니다' },
  PENDING: { tone: 'notice', icon: Clock, text: '심사 중입니다. 승인 후 출제할 수 있습니다' },
  APPROVED: { tone: 'success', icon: CircleCheck, text: '인증된 기업입니다' },
  REJECTED: { tone: 'error', icon: CircleX, text: '반려되었습니다. 수정하여 다시 저장해 주세요' },
}

// 화면 위에 인증 상태를 알리는 띠
// - status: 'NOT_REQUESTED' | 'PENDING' | 'APPROVED' | 'REJECTED'
export default function VerificationBand({ status }) {
  const { tone, icon, text } = BANDS[status]

  return (
    <NoticeBox role="status" tone={tone} size="lg" icon={icon}>
      {text}
    </NoticeBox>
  )
}
