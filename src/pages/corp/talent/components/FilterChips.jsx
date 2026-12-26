// 목록 위의 칩 묶음. 하나만 고른다. 포지션 제안의 목록들이 같이 쓴다
// options는 [{ value, label }]이다
export default function FilterChips({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-9 cursor-pointer rounded-lg border border-gray-line bg-surface px-3.5 text-[13.5px] font-bold text-muted hover:text-ink aria-pressed:border-corp-navy aria-pressed:bg-corp-navy aria-pressed:text-surface"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
