import Badge from '../../../../components/ui/Badge.jsx'

// 연습 문제 상태마다 보여 줄 글과 색
const STATUS = {
  NEEDS_CHECK: { label: '확인 필요', tone: 'notice' },
  PUBLISHED: { label: '공개', tone: 'success' },
}

// 연습 문제 상태 알약. status: 'NEEDS_CHECK' | 'PUBLISHED'
export default function PracticeStatusBadge({ status }) {
  const { label, tone } = STATUS[status]

  return <Badge tone={tone}>{label}</Badge>
}
