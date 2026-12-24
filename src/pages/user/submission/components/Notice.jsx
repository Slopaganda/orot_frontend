import { CircleAlert } from 'lucide-react'

// 노란 안내 상자. tone="danger"면 빨간 강조
export default function Notice({ lines, tone = 'notice', className = '' }) {
  const box = tone === 'danger' ? 'border-error-line bg-error-bg' : 'border-notice-line bg-notice'

  return (
    <div role="note" className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${box} ${className}`}>
      <CircleAlert aria-hidden="true" size={16} strokeWidth={2} className="mt-0.5 flex-none text-notice-ink/70" />
      <div className="break-keep text-[12.5px] leading-[1.6] font-medium text-notice-ink [&_b]:font-extrabold">
        {lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </div>
  )
}
