import { Lightbulb } from 'lucide-react'

// 상자 색
const TONES = {
  notice: 'border-notice-line bg-notice text-notice-ink',
  success: 'border-success/30 bg-[color-mix(in_srgb,var(--color-success)_10%,var(--color-surface))] text-success',
  error: 'border-error/30 bg-[color-mix(in_srgb,var(--color-error)_8%,var(--color-surface))] text-error',
}

// 상자 크기
const SIZES = {
  md: 'rounded-xl px-3 py-2.5 text-[12.5px] font-semibold',
  lg: 'rounded-2xl px-3.5 py-3 text-[13.5px] font-bold md:px-4 md:text-[14.5px]',
}

// 아이콘이 붙은 안내 상자
// - children: 안내 문구. 여러 줄이면 <p>를 나란히 넣는다
// - tone: 색. size: 크기. icon: lucide 아이콘
// - className: 바깥 여백. 쓰는 곳에서 정한다
// - 나머지 값(role 등)은 바깥 <div>에 그대로 넘긴다
export default function NoticeBox({ children, tone = 'notice', size = 'md', icon: Icon = Lightbulb, className = '', ...props }) {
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
