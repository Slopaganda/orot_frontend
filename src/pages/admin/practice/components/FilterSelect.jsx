import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

// 목록 위의 걸러 보기 드롭다운
// - label: 이름, options: [{ value, label }], value: 고른 값, onChange: 고른 값을 넘겨 부른다
export default function FilterSelect({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const selected = options.find((option) => option.value === value)

  // 바깥을 누르면 닫는다
  useEffect(() => {
    if (!open) return
    const close = (e) => !rootRef.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  // 고르거나 Esc를 누르면 닫고, 포커스를 칸으로 돌려준다
  const closeWithFocus = () => {
    setOpen(false)
    triggerRef.current.focus()
  }

  const handlePick = (nextValue) => {
    onChange(nextValue)
    closeWithFocus()
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(e) => e.key === 'Escape' && open && closeWithFocus()}
      // Tab 키로 벗어나도 닫는다
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${selected.label}`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-11 min-w-36 cursor-pointer items-center justify-between gap-2 rounded-xl bg-canvas px-4 text-[13.5px] font-bold"
      >
        {selected.label}
        <ChevronDown
          aria-hidden="true"
          size={16}
          className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        // 아래 표를 밀지 않고 겹쳐서 뜬다
        <ul className="absolute right-0 top-full z-10 mt-2 w-full rounded-2xl border border-line bg-surface p-1.5 shadow-lg">
          {options.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                aria-pressed={option.value === value}
                onClick={() => handlePick(option.value)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-[13.5px] font-semibold text-muted hover:bg-canvas hover:text-ink aria-pressed:font-extrabold aria-pressed:text-ink"
              >
                {option.label}
                {option.value === value && <Check aria-hidden="true" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
