import { CircleAlert, CircleCheck, CircleX, Clock } from 'lucide-react'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'

// 인증 상태마다 보여 줄 색, 아이콘, 문구
const BANDS = {
  NOT_REQUESTED: { tone: 'yellow', icon: CircleAlert, text: '필수 항목을 저장하면 인증이 신청됩니다' },
  PENDING: { tone: 'yellow', icon: Clock, text: '심사 중입니다. 승인 후 출제할 수 있습니다' },
  APPROVED: { tone: 'green', icon: CircleCheck, text: '인증된 기업입니다' },
  REJECTED: { tone: 'error', icon: CircleX, text: '반려되었습니다. 수정하여 다시 저장해 주세요' },
}

// 화면 위에 인증 상태를 알리는 띠
// - status: 'NOT_REQUESTED' | 'PENDING' | 'APPROVED' | 'REJECTED'
// - reason: 관리자가 남긴 사유. 반려되었을 때만 문구 아래에 보여 준다
export default function VerificationBand({ status, reason }) {
  const { tone, icon, text } = BANDS[status]

  return (
    <NoticeBox role="status" tone={tone} size="lg" icon={icon}>
      <p>{text}</p>
      {status === 'REJECTED' && reason && <p className="font-semibold whitespace-pre-line">반려 사유: {reason}</p>}
    </NoticeBox>
  )
}
