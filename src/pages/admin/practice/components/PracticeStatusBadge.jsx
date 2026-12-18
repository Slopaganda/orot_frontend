// 연습 문제 상태마다 보여 줄 글과 색
const STATUS = {
  NEEDS_CHECK: { label: '확인 필요', style: 'bg-notice text-notice-ink' },
  PUBLISHED: { label: '공개', style: 'bg-success/10 text-success' },
}

// 연습 문제 상태 알약. status: 'NEEDS_CHECK' | 'PUBLISHED'
export default function PracticeStatusBadge({ status }) {
  const { label, style } = STATUS[status]

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${style}`}>
      {label}
    </span>
  )
}
