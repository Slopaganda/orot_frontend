import { Calendar } from 'lucide-react'

// 달력 아이콘이 붙은 일정 글씨
export default function CalendarText({ children }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-7 flex-none items-center justify-center rounded-[9px] bg-canvas text-muted">
        <Calendar aria-hidden="true" size={15} />
      </span>
      {children}
    </span>
  )
}
