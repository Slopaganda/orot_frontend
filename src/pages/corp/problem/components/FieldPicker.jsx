import { ChartNoAxesColumn, Cpu, Infinity as InfinityIcon, Monitor, Server, Shield } from 'lucide-react'

// 고를 수 있는 분야. 이름이 곧 화면에 보이는 글이자 저장하는 값이다
const FIELDS = [
  { name: '백엔드', icon: Server },
  { name: '프론트엔드', icon: Monitor },
  { name: '데이터', icon: ChartNoAxesColumn },
  { name: 'AI', icon: Cpu },
  { name: 'DevOps', icon: InfinityIcon },
  { name: '보안', icon: Shield },
]

// 분야 선택. 버튼 6개를 3열로 놓고, 눌러서 켜고 끈다(여러 개 가능)
// - value: 고른 분야 이름들. 예) ['백엔드', 'AI']
// - onChange: 바뀐 목록을 통째로 넘겨 부른다
export default function FieldPicker({ value, onChange }) {
  // 이미 골랐으면 빼고, 아니면 더한다
  const toggle = (name) => onChange(value.includes(name) ? value.filter((v) => v !== name) : [...value, name])

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {FIELDS.map(({ name, icon: Icon }) => {
        const selected = value.includes(name)
        return (
          <button
            key={name}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(name)}
            className={`flex min-h-[54px] cursor-pointer items-center gap-[11px] rounded-[14px] border px-3 text-left text-[14.5px] font-extrabold ${
              selected ? 'border-ink bg-canvas text-ink' : 'border-line bg-surface text-muted'
            }`}
          >
            {/* 아이콘 칸 */}
            <span className="flex h-[30px] w-[30px] flex-none items-center justify-center rounded-[9px] bg-muted/15">
              <Icon aria-hidden="true" size={17} />
            </span>
            {name}
          </button>
        )
      })}
    </div>
  )
}
