import { Lightbulb } from 'lucide-react'

// 상자 색
const TONES = {
  yellow: 'border-yellow-line bg-yellow-bg text-yellow-ink',
  green: 'border-green-line bg-green-bg text-green-ink',
  error: 'border-red-line bg-red-bg text-red-ink',
}

// 상자 크기
const SIZES = {
  md: 'rounded-xl px-3 py-2.5 text-[12.5px] font-semibold',
  lg: 'rounded-2xl px-3.5 py-3 text-[13.5px] font-bold md:px-4 md:text-[14.5px]',
}

// 아이콘이 붙은 안내 상자
export default function NoticeBox({ children, tone = 'yellow', size = 'md', icon: Icon = Lightbulb, className = '', ...props }) {
  return (
    <div
      className={`flex items-center gap-2.5 break-keep border leading-[1.6] tracking-[-0.01em] ${SIZES[size]} ${TONES[tone]} ${className}`}
      {...props}
    >
      <span className="flex h-6.5 w-6.5 flex-none items-center justify-center rounded-full bg-surface">
        <Icon aria-hidden="true" size={17} />
      </span>
      <div>{children}</div>
    </div>
  )
}
