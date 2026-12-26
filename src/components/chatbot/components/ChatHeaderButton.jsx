// 챗봇 위쪽의 동그란 아이콘 버튼. icon은 lucide 아이콘 컴포넌트
export default function ChatHeaderButton({ icon: Icon, label, onClick, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid size-11 flex-none cursor-pointer place-items-center rounded-full text-label hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-point ${className}`}
    >
      <Icon aria-hidden="true" size={20} />
    </button>
  )
}
