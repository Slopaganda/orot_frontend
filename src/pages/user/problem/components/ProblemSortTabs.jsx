// 정렬 기준. value는 서버의 sort 값과 같다
const SORTS = [
  { value: 'DEADLINE', label: '마감 임박순' },
  { value: 'LATEST', label: '최신순' },
]

// 문제 목록의 정렬 버튼. 마감 임박순과 최신순 중 하나를 고른다
// - value: 지금 정렬 기준, onChange: 고른 기준을 넘겨 부른다
export default function ProblemSortTabs({ value, onChange }) {
  return (
    <div role="group" aria-label="정렬" className="inline-flex gap-0.5 rounded-xl bg-surface p-1 shadow-sm ring-1 ring-ink/5">
      {SORTS.map((sort) => {
        const selected = value === sort.value
        return (
          <button
            key={sort.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(sort.value)}
            className={`cursor-pointer rounded-[9px] px-2.25 py-1.75 text-[12.5px] font-bold md:px-3 md:text-[13px] ${
              selected ? 'bg-canvas text-ink' : 'text-muted'
            }`}
          >
            {sort.label}
          </button>
        )
      })}
    </div>
  )
}
