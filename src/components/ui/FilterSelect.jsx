import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

// 칸의 모양. filter는 목록 위의 걸러 보기, field는 입력 창 안의 칸(Input과 같은 테두리와 높이)
const TRIGGER_STYLES = {
  filter: 'min-h-11 min-w-36 rounded-xl bg-canvas px-4 text-[13.5px] font-bold',
  field: 'min-h-[46px] w-full rounded-[10px] border border-field bg-surface px-3.5 text-[14.5px]',
}

// 드롭다운. 목록 위의 걸러 보기와 입력 창의 고르는 칸이 같이 쓴다
// label은 이름, options는 [{ value, label }], value는 고른 값이고, 고르면 onChange에 그 값을 넘겨 부른다
export default function FilterSelect({ label, options, value, onChange, variant = 'filter' }) {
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
      // Esc는 목록만 닫는다. 입력 창(dialog) 안에서는 창까지 닫히지 않게 기본 동작을 막는다
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        e.preventDefault()
        closeWithFocus()
      }}
      // Tab 키로 벗어나도 닫는다
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${selected.label}`}
        aria-expanded={open}
        onClick={(e) => {
          // 사파리는 누른 버튼에 커서를 두지 않아, Esc가 목록이 아니라 뒤의 입력 창을 닫는다
          e.currentTarget.focus()
          setOpen((prev) => !prev)
        }}
        className={`flex cursor-pointer items-center justify-between gap-2 ${TRIGGER_STYLES[variant]}`}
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
