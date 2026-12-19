import { AppWindow, ChartColumn, Check, Cloud, Cpu, Server, Shield } from 'lucide-react'

// 고를 수 있는 분야. 이름은 서버의 분야 이름과 같아야 한다
const FIELDS = [
  { name: '백엔드', icon: Server },
  { name: '프론트엔드', icon: AppWindow },
  { name: '데이터', icon: ChartColumn },
  { name: 'AI', icon: Cpu },
  { name: 'DevOps', icon: Cloud },
  { name: '보안', icon: Shield },
]

// 3단계 ①: 분야 카드. 여러 개 고를 수 있다
// - value: 고른 분야 이름 목록
// - onChange: 바뀐 목록을 넘겨 부른다
// - disabled: 저장·게시 중이면 못 누른다
// - recommended: AI가 추천한 분야 이름 목록. 'AI 추천' 표시를 붙인다
export default function FieldPicker({ value, onChange, disabled, recommended = [] }) {
  // 고른 분야를 다시 누르면 뺀다
  const toggle = (name) => onChange(value.includes(name) ? value.filter((f) => f !== name) : [...value, name])

  return (
    <>
      <div className="flex items-center justify-between">
        <b className="text-sm">직무 분야 선택</b>
        <span className="rounded-full bg-blue-bg px-2.5 py-1 text-xs font-bold text-blue-ink">{value.length}개 선택됨</span>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-2 gap-2.5">
        {FIELDS.map(({ name, icon: Icon }) => {
          const selected = value.includes(name)
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => toggle(name)}
              className="relative flex flex-col justify-between gap-2 rounded-2xl border-[1.5px] border-line bg-surface p-3.5 text-left text-[15px] font-extrabold text-label aria-pressed:border-blue-ink/50 aria-pressed:bg-blue-bg/50 aria-pressed:text-ink aria-pressed:ring-3 aria-pressed:ring-blue-ink/5"
            >
              {/* 아이콘은 둥근 네모 안에. 고르면 파란 바탕에 흰 아이콘 */}
              <span className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${selected ? 'bg-blue-ink text-surface' : 'bg-blue-bg text-blue-ink'}`}>
                <Icon aria-hidden="true" size={16} strokeWidth={2.5} />
              </span>

              {/* 고른 카드 오른쪽 위의 체크 */}
              {selected && (
                <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-ink text-surface">
                  <Check aria-hidden="true" size={12} strokeWidth={3.2} />
                </span>
              )}

              <span className="flex flex-wrap items-center gap-1.5">
                {name}
                {recommended.includes(name) && (
                  <span className="rounded-full border border-blue-line bg-blue-bg px-[7px] py-0.5 text-[10.5px] text-blue-ink">AI 추천</span>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}
