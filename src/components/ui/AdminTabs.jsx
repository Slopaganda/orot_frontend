// 관리자 목록 위의 알약 탭. 하나만 고른다. tabs는 { value, label } 목록
export default function AdminTabs({ tabs, value, onChange }) {
  return (
    <div className="flex gap-0.5 rounded-xl bg-canvas p-1">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          type="button"
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={`cursor-pointer rounded-[9px] px-3.5 py-1.5 text-[13px] font-bold ${
            value === tab.value ? 'bg-surface text-ink shadow-sm' : 'text-muted'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
