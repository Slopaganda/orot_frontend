import { Bookmark } from 'lucide-react'
import { useState } from 'react'
import { useToggleBookmark } from '../../../../hooks/useProblems.js'

// 관심 문제 담기·해제 버튼. 서버에 보내서 성공했을 때만 모양이 바뀐다
export default function BookmarkButton({ problemId, initialBookmarked = false, className = '' }) {
  // 지금 담겨 있는지 상태
  const [bookmarked, setBookmarked] = useState(initialBookmarked)

  // 서버에 담기·해제 요청 보내기
  const toggle = useToggleBookmark()

  // 실패하면 상태를 그대로 둔다. 보내는 중에는 다시 누를 수 없다
  const handleClick = () => {
    toggle.mutate({ problemId, bookmarked }, { onSuccess: () => setBookmarked(!bookmarked) })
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
