import { FIELDS } from '../../constants/fields.js'

// 직무 분야 알약. 분야마다 색과 아이콘이 다르다
// - name: 분야 이름, className: 놓을 자리(위치 등)를 덧붙인다. 목록에 없는 이름은 회색으로 보여 준다
export default function FieldChip({ name, className = '' }) {
  const field = FIELDS.find((item) => item.name === name)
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
