// 알약 색 목록. 테두리·배경·글자색이 한 묶음이다. 색을 늘리려면 한 줄 추가한다
const TONES = {
  gray: 'border-gray-line bg-gray-bg text-gray-ink',
  neutral: 'border-line bg-canvas text-label',
  plain: 'border-gray-line bg-surface text-gray-ink',
  point: 'border-point-line bg-point-bg text-point-ink',
  blue: 'border-blue-line bg-blue-bg text-blue-ink',
  violet: 'border-violet-line bg-violet-bg text-violet-ink',
  success: 'border-success-line bg-success-bg text-success-ink',
  error: 'border-error-line bg-error-bg text-error-ink',
  rust: 'border-rust-line bg-rust-bg text-rust-ink',
  notice: 'border-notice-line bg-notice-bg text-notice-ink',
  orange: 'border-orange-line bg-orange-bg text-orange-ink',
}

// 상태를 보여 주는 알약. 분야 알약처럼 테두리가 있고, 색은 tone으로 고른다
export default function Badge({ tone = 'gray', className = '', ...props }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-extrabold ${TONES[tone]} ${className}`}
      {...props}
    />
  )
}
