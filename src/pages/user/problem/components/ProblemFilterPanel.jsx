import { Check, LayoutGrid, RotateCcw, Search } from 'lucide-react'
import { FIELDS } from '../../../../constants/fields.js'

// 분야 버튼 목록. 맨 앞의 '전체'는 분야 조건이 없다는 뜻이라 name이 빈 글자다
const FIELD_OPTIONS = [{ name: '', label: '전체', icon: LayoutGrid }, ...FIELDS.map(({ name, icon }) => ({ name, label: name, icon }))]

// 문제 목록의 필터: 검색, 직무 분야, 공개 여부. PC는 왼쪽에 두고, 좁은 화면은 서랍 안에 넣는다
// - filters: { keyword, field, includePublic, includePrivate }
// - onChange: 바뀐 값만 담아 부른다. 예) onChange({ field: '백엔드' })
// - onReset: 필터 초기화 버튼을 눌렀을 때
export default function ProblemFilterPanel({ filters, onChange, onReset }) {
  const { keyword, field, includePublic, includePrivate } = filters

  return (
    <>
      {/* 검색창: 글자를 칠 때마다 onChange로 알린다 */}
      <label className="flex min-h-10.5 items-center gap-2 rounded-xl bg-canvas px-4">
        <Search size={17} aria-hidden="true" className="flex-none text-muted" />
        <input
          type="search"
          value={keyword}
          onChange={(e) => onChange({ keyword: e.target.value })}
          placeholder="문제, 기업, 기술 검색"
          aria-label="검색"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
      </label>

      {/* 직무 분야: 하나만 고른다. 전체는 name이 빈 글자라서 분야 조건이 없어진다 */}
      <nav aria-label="직무 분야" className="mt-4 flex flex-col">
        {FIELD_OPTIONS.map(({ name, label, icon: Icon }) => {
          const selected = field === name
          return (
            <button
              key={label}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ field: name })}
              className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 text-[15px] ${
                selected ? 'bg-point-light font-extrabold text-ink ring-[1.5px] ring-point' : 'font-semibold text-label hover:bg-canvas'
              }`}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" className={selected ? 'text-point' : 'text-muted'} />
              {label}
            </button>
          )
        })}
      </nav>

      {/* 풀이 방식: 공개·비공개 문제를 각각 포함할지 */}
      <div className="mt-3 border-t border-line px-1.5 pt-3.5">
        <p className="mb-1.5 ml-2 text-[12.5px] font-extrabold text-muted">풀이 방식</p>
        <Checkbox label="공개 문제" checked={includePublic} onChange={(checked) => onChange({ includePublic: checked })} />
        <Checkbox label="비공개 문제" checked={includePrivate} onChange={(checked) => onChange({ includePrivate: checked })} />
      </div>

      {/* 맨 아래: 필터 초기화. mt-auto로 패널이 길어도 바닥에 붙는다 */}
      <div className="mt-auto flex justify-center border-t border-line pt-2.5">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 text-[13.5px] font-bold text-muted hover:bg-canvas"
        >
          <RotateCcw size={14} aria-hidden="true" />
          필터 초기화
        </button>
      </div>
    </>
  )
}

// 체크 칸. 실제 체크박스는 숨기고 모양만 직접 그린다
function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex min-h-9.5 cursor-pointer items-center gap-2.5 rounded-[10px] px-2 text-[14.5px] font-bold text-label hover:bg-canvas">
      {/* peer: 숨긴 체크박스의 상태(체크, 포커스)에 따라 아래 모양 칸의 색이 바뀐다 */}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="flex h-5 w-5 flex-none items-center justify-center rounded-md border-[1.5px] border-field bg-surface text-transparent peer-checked:border-point peer-checked:bg-point peer-checked:text-surface peer-focus-visible:ring-3 peer-focus-visible:ring-point/25"
      >
        <Check size={13} strokeWidth={3.5} />
      </span>
      {label}
    </label>
  )
}
