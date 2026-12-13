import { Lightbulb } from 'lucide-react'

// 전구 아이콘이 붙은 노란 안내 상자
// - children: 안내 문구. 여러 줄이면 <p>를 나란히 넣는다
// - className: 바깥 여백. 쓰는 곳에서 정한다
export default function NoticeBox({ children, className = '' }) {
  return (
    <div
      className={`flex items-center gap-2.5 break-keep rounded-xl border border-notice-line bg-notice px-3 py-2.5 text-[12.5px] font-semibold leading-[1.6] tracking-[-0.01em] text-notice-ink ${className}`}
    >
      <span className="flex h-6.5 w-6.5 flex-none items-center justify-center rounded-full bg-surface">
        <Lightbulb aria-hidden="true" size={17} />
      </span>
      <div>{children}</div>
    </div>
  )
}
