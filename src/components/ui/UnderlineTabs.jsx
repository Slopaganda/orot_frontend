// 밑줄 탭. 하나만 고르고, 방향키로 옆 탭으로 옮긴다. 아래 선은 부모 줄이 긋는다
export default function UnderlineTabs({ label, idPrefix, tabs, value, onChange, panelId }) {
  // 좌우 방향키로 옆 탭을 고르고 커서도 옮긴다. 끝에서는 반대쪽 끝으로 간다
  const moveTab = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = tabs.findIndex((tab) => tab.value === value)
    const next = tabs[(index + step + tabs.length) % tabs.length]
    onChange(next.value)
    document.getElementById(`${idPrefix}-${next.label}`).focus()
  }

  return (
    <div role="tablist" aria-label={label} className="flex gap-6">
      {tabs.map((tab) => (
        <button
          key={tab.label}
          id={`${idPrefix}-${tab.label}`}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          aria-controls={panelId}
          // 고른 탭만 Tab 키 순서에 넣는다. 옆 탭은 방향키로 옮긴다
          tabIndex={value === tab.value ? 0 : -1}
          onKeyDown={moveTab}
          onClick={() => onChange(tab.value)}
          className="-mb-px min-h-[46px] cursor-pointer border-b-2 border-transparent text-[15px] font-extrabold text-muted hover:text-ink aria-selected:border-ink aria-selected:text-ink"
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
