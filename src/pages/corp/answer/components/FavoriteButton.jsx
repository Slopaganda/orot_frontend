import { Star } from 'lucide-react'

// 관심 풀이 별 버튼. 담겨 있으면 별이 채워진다. 담기·빼기 요청은 부모가 보낸다
export default function FavoriteButton({ favorite, anonymousNo, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={favorite}
      aria-label={`${anonymousNo} 관심 풀이`}
      title={favorite ? '관심 풀이에서 빼기' : '관심 풀이에 담기'}
      className={`inline-flex size-9 flex-none cursor-pointer items-center justify-center rounded-full transition hover:bg-surface disabled:cursor-default disabled:opacity-60 ${favorite ? 'text-point' : 'text-corp-text-4 hover:text-point'}`}
    >
      <Star size={18} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  )
}
