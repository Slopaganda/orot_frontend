import { FIELDS } from '../../constants/fields.js'

// 직무 분야 알약. as="button"이면 같은 모양의 선택 버튼으로 쓴다.
export default function FieldChip({ as: Tag = 'span', name, className = '', ...props }) {
  // 이름으로 분야 정보(아이콘·색)를 찾는다
  const field = FIELDS.find((item) => item.name === name)

  // 분야 아이콘. 분야를 못 찾으면 없다
  const Icon = field?.icon
  const buttonStyle = Tag === 'button'
    ? 'cursor-pointer transition-shadow hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-surface aria-pressed:ring-2 aria-pressed:ring-current aria-pressed:ring-offset-2 aria-pressed:ring-offset-surface disabled:cursor-default disabled:opacity-40'
    : ''

  return (
    <Tag
      {...(Tag === 'button' ? { type: 'button' } : {})}
      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-extrabold ${field?.color ?? 'border-line bg-canvas text-label'} ${buttonStyle} ${className}`}
      {...props}
    >
      {Icon && <Icon size={13} strokeWidth={1.8} aria-hidden="true" />}
      {name}
    </Tag>
  )
}
