import { Bookmark } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { useToggleBookmark } from '../../../../hooks/useProblems.js'

// 문제 상세의 관심 문제 저장 버튼. 담겨 있는지는 상세 응답의 bookmarked를 그대로 쓴다
export default function DetailBookmarkButton({ problemId, bookmarked = false, iconOnly = false, className = '' }) {
  // 서버에 담기·해제 요청 보내기
  const toggle = useToggleBookmark()

  // 버튼에 보여 줄 글
  const label = bookmarked ? '관심 문제에 저장됨' : '관심 문제 저장'

  return (
    <Button
      variant="outline"
      onClick={() => toggle.mutate({ problemId, bookmarked })}
      disabled={toggle.isPending}
      aria-pressed={bookmarked}
      aria-label={iconOnly ? label : undefined}
      className={`flex items-center justify-center gap-2 ${bookmarked ? 'text-point' : ''} ${className}`}
    >
      <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
      {!iconOnly && label}
    </Button>
  )
}
