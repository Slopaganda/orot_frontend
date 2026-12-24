// 목록 위의 칩 묶음. 하나만 고른다. 모양은 연습 기록의 분야 칩과 같다
export default function FilterChips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-9 cursor-pointer rounded-lg border border-line bg-surface px-3.5 text-[13.5px] font-bold text-label aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
