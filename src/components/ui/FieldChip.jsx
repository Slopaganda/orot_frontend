import { FIELDS } from '../../constants/fields.js'

// 직무 분야 알약. 분야마다 색과 아이콘이 다르다
export default function FieldChip({ name, className = '' }) {
  // 이름으로 분야 정보(아이콘·색)를 찾는다
  const field = FIELDS.find((item) => item.name === name)

  // 분야 아이콘. 분야를 못 찾으면 없다
  const Icon = field?.icon

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-extrabold ${field?.color ?? 'border-line bg-canvas text-label'} ${className}`}
    >
      {Icon && <Icon size={13} strokeWidth={1.8} aria-hidden="true" />}
      {name}
    </span>
  )
}
