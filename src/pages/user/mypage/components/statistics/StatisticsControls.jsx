import Button from '../../../../../components/ui/Button.jsx'

export default function StatisticsControls({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl bg-canvas p-1">
      {options.map(({ value: option, label: text }) => (
        <Button
          key={option}
          variant={value === option ? 'primary' : 'text'}
          size="sm"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`focus-visible:outline-2 focus-visible:outline-ink ${value === option ? 'shadow-sm' : 'hover:text-ink'}`}
        >
          {text}
        </Button>
      ))}
    </div>
  )
}
