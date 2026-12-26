import Badge from '../../../../components/ui/Badge.jsx'

// 인증 상태마다 보여 줄 글과 색
const STATUS = {
  PENDING: { label: '심사 중', tone: 'notice' },
  APPROVED: { label: '승인', tone: 'success' },
  REJECTED: { label: '반려', tone: 'error' },
}

// 인증 상태 알약. status: 'PENDING' | 'APPROVED' | 'REJECTED'
export default function StatusBadge({ status }) {
  const { label, tone } = STATUS[status]

  return <Badge tone={tone}>{label}</Badge>
}
