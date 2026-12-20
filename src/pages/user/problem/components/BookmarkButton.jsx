import { Bookmark } from 'lucide-react'
import { useToggleBookmark } from '../../../../hooks/useProblems.js'

// 관심 문제 담기·해제 버튼. 담겨 있는지는 목록이 준 값(bookmarked)을 그대로 쓴다
export default function BookmarkButton({ problemId, bookmarked = false, className = '' }) {
  // 서버에 담기·해제 요청 보내기. 목록을 다시 불러올 때까지 보내는 중으로 본다
  const toggle = useToggleBookmark()

  // 보내는 중에는 다시 누를 수 없고, 실패하면 모양이 그대로다
  const handleClick = () => {
    toggle.mutate({ problemId, bookmarked })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={toggle.isPending}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? '관심 문제에서 빼기' : '관심 문제에 담기'}
      className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface shadow-sm ring-1 ring-line transition disabled:cursor-default disabled:opacity-60 ${bookmarked ? 'text-point' : 'text-label hover:text-point'} ${className}`}
    >
      <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  )
}
