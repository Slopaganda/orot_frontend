// 인증 상태마다 보여 줄 글과 색
const STATUS = {
  PENDING: { label: '심사 중', style: 'bg-notice text-notice-ink' },
  APPROVED: { label: '승인', style: 'bg-success/10 text-success' },
  REJECTED: { label: '반려', style: 'bg-error/10 text-error' },
}

// 인증 상태 알약. status: 'PENDING' | 'APPROVED' | 'REJECTED'
export default function StatusBadge({ status }) {
  const { label, style } = STATUS[status]

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabold ${style}`}>
      {label}
    </span>
  )
}
