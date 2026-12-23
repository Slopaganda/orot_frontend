// 정렬 기준. value는 서버의 sort 값과 같다
const SORTS = [
  { value: 'DEADLINE', label: '마감 임박순' },
  { value: 'LATEST', label: '최신순' },
]

// 문제 목록의 정렬 칩. 마감 임박순과 최신순 중 하나를 고른다. 모양은 기업 목록의 분야 칩과 같다
export default function ProblemSortTabs({ value, onChange }) {
  return (
    <div role="group" aria-label="정렬" className="flex gap-2">
      {SORTS.map((sort) => {
        const selected = value === sort.value
        return (
          <button
            key={sort.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(sort.value)}
            className={`min-h-9 cursor-pointer rounded-lg border px-3.5 text-[13px] font-extrabold ${
              selected
                ? 'border-ink bg-ink text-surface'
                : 'border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            {sort.label}
          </button>
        )
      })}
    </div>
  )
}
