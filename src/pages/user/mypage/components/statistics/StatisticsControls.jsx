export default function StatisticsControls({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl bg-canvas p-1">
      {options.map(({ value: option, label: text }) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`min-h-9 cursor-pointer rounded-lg px-3 text-[13px] font-bold focus-visible:outline-2 focus-visible:outline-ink ${value === option ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
