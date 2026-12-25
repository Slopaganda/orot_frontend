import Button from '../../../../../components/ui/Button.jsx'

// 선택 버튼 묶음. 흰 카드 안에서는 회색 바탕, 회색 화면 위에 바로 놓일 때는 onCanvas를 주어 흰 바탕과 테두리를 쓴다
export default function StatisticsControls({ label, value, options, onChange, onCanvas = false }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex flex-wrap gap-1 rounded-xl p-1 ${onCanvas ? 'border border-line bg-surface' : 'bg-canvas'}`}
    >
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
