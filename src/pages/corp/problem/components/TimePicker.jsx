import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { pad } from '../../../../utils/date.js'

const PERIODS = [
  { value: 'am', text: '오전' },
  { value: 'pm', text: '오후' },
]
const HOURS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, text: `${String(i + 1).padStart(2, '0')}시` })) // 1~12
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5) // 0, 5, ... 55

// 목록 한 열. 항목을 눌러 고르고, 고른 항목은 가운데에서 강조된다
function Column({ label, items, selected, onPick }) {
  const boxRef = useRef(null)

  // 고른 항목이 가운데에 오도록 스크롤한다
  useEffect(() => {
    const box = boxRef.current
    const current = box.querySelector('[aria-pressed="true"]')
    if (current) box.scrollTo({ top: current.offsetTop - (box.clientHeight - current.offsetHeight) / 2, behavior: 'smooth' })
  }, [selected])

  return (
    <div ref={boxRef} role="group" aria-label={label} className="h-[126px] flex-1 overflow-y-auto py-[45px] [scrollbar-width:none]">
      {items.map(({ value, text }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === selected}
          onClick={() => onPick(value)}
          className="block h-9 w-full cursor-pointer text-sm font-semibold text-muted/60 hover:text-ink aria-pressed:bg-canvas aria-pressed:font-extrabold aria-pressed:text-ink"
        >
          {text}
        </button>
      ))}
    </div>
  )
}

// 마감 시각 선택. 칸을 누르면 오전/오후 · 시 · 분 목록이 아래로 내려온다
// - value: 고른 시각 '18:00' (24시간, 비어 있으면 '00:00')
// - onChange: 바뀐 시각을 같은 모양으로 넘겨 부른다
export default function TimePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)

  // 키보드로 닫을 때(Esc, 확인)는 포커스를 칸 버튼으로 돌려준다. 바깥을 눌러 닫을 때는 누른 곳이 포커스를 가져간다
  const closeWithFocus = () => {
    setOpen(false)
    triggerRef.current?.focus()
  }

  // 바깥을 누르면 닫는다
  useEffect(() => {
    if (!open) return
    const close = (e) => !rootRef.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const [hour24, minute] = (value || '00:00').split(':').map(Number)
  const period = hour24 >= 12 ? 'pm' : 'am'
  const hour12 = hour24 % 12 || 12

  // 오전/오후·시·분을 24시간 글자로 합쳐 넘긴다
  const change = (nextPeriod, nextHour12, nextMinute) => {
    const nextHour24 = (nextHour12 % 12) + (nextPeriod === 'pm' ? 12 : 0)
    onChange(`${pad(nextHour24)}:${pad(nextMinute)}`)
  }

  // 5분 단위가 아닌 분(예: 18:03)도 목록에 끼워 넣어 보여 준다
  const minuteValues = MINUTES.includes(minute) ? MINUTES : [...MINUTES, minute].sort((a, b) => a - b)
  const minuteItems = minuteValues.map((m) => ({ value: m, text: `${pad(m)}분` }))

  return (
    <div ref={rootRef} className="relative" onKeyDown={(e) => e.key === 'Escape' && closeWithFocus()}>
      {/* 고른 시각. 누르면 목록이 열리고 닫힌다 */}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-[46px] w-full cursor-pointer items-center justify-between rounded-2xl border border-line bg-surface px-4 text-[15px] font-extrabold focus-visible:ring-1 focus-visible:ring-ink focus-visible:outline-none"
      >
        {period === 'pm' ? '오후' : '오전'} {pad(hour12)}:{pad(minute)}
        <ChevronDown aria-hidden="true" size={18} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        // 아래 내용을 밀지 않고 겹쳐서 뜬다
        <div className="absolute inset-x-0 top-full z-10 mt-2 rounded-2xl border border-line bg-surface p-2 shadow-lg">
          <div role="group" aria-label="마감 시각" className="relative flex">
            <Column label="오전 오후" items={PERIODS} selected={period} onPick={(p) => change(p, hour12, minute)} />
            <Column label="시" items={HOURS} selected={hour12} onPick={(h) => change(period, h, minute)} />
            <Column label="분" items={minuteItems} selected={minute} onPick={(m) => change(period, hour12, m)} />
            {/* 위아래를 흐리게 가린다 */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-9 bg-gradient-to-b from-surface" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-surface" />
          </div>
          <button
            type="button"
            onClick={closeWithFocus}
            className="mt-2 h-10 w-full cursor-pointer rounded-xl bg-ink text-sm font-bold text-surface"
          >
            확인
          </button>
        </div>
      )}
    </div>
  )
}
