import { LogOut } from 'lucide-react'

// 작업 화면(풀이 작성·문제 출제) 헤더의 나가기 버튼
// label은 화면 읽기 프로그램용 이름이다. 없으면 글자(나가기)가 그대로 이름이 된다
export default function ExitButton({ onClick, label, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full pr-3.5 pl-3 text-sm font-bold text-label hover:bg-surface hover:text-ink ${className}`}
    >
      <LogOut aria-hidden="true" size={16} strokeWidth={2.2} />
      나가기
    </button>
  )
}
