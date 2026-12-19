import { Clock, ImageIcon, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import useAuthStore from '../../../../stores/authStore.js'
import { problemDetailPath } from '../../../../constants/paths.js'
import { toDeadlineText } from '../../../../utils/date.js'
import { toImageUrl } from '../../../../utils/imageUrl.js'
import BookmarkButton from './BookmarkButton.jsx'

// 문제 목록의 카드 한 장. 누르면 문제 상세로 가고, 구직자는 오른쪽 위 버튼으로 관심 문제에 담는다
export default function ProblemCard({ problem }) {
  const { problemId, title, companyName, companyImageUrl, fieldNames, tags, deadlineAt, timeLimitMinutes, bookmarked } = problem

  // 구직자만 관심 문제에 담을 수 있다
  const canBookmark = useAuthStore((state) => state.role === 'USER')

  // 제한시간이 있으면 비공개 문제다
  const isPrivate = timeLimitMinutes != null

  return (
    // 버튼은 링크 안에 넣을 수 없어서, 링크 위에 겹쳐 놓는다
    <div className="group relative transition hover:-translate-y-0.5">
      <Link
        to={problemDetailPath(problemId)}
        className="flex h-full flex-col overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-line transition group-hover:shadow-md"
      >
        {/* 위: 기업 사진, 분야 */}
        <div className="relative flex aspect-[16/7.7] items-center justify-center bg-line text-muted">
          {companyImageUrl ? (
            <img src={toImageUrl(companyImageUrl)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <ImageIcon size={44} strokeWidth={1.5} aria-hidden="true" />
          )}
          {fieldNames.length > 0 && (
            <div className="absolute right-3 bottom-3 left-3 flex flex-wrap gap-1.5">
              {fieldNames.map((name) => (
                <FieldChip key={name} name={name} />
              ))}
            </div>
          )}
        </div>

        {/* 아래: 기업명, 제목, 태그, 마감일과 비공개 표시 */}
        <div className="flex flex-1 flex-col px-4.5 pt-3.5 pb-3.5">
          <p className="text-sm font-bold text-label">{companyName}</p>
          <h3 className="mt-1.5 line-clamp-1 text-lg leading-[1.42] font-extrabold tracking-[-0.025em]">{title}</h3>
          <ul className="mt-3 mb-3.5 flex gap-1.5 overflow-hidden py-px">
            {tags.slice(0, 3).map((tag) => (
              <li
                key={tag}
                className="shrink-0 rounded-full bg-canvas px-2.75 py-1 text-xs font-bold text-label ring-1 ring-line"
              >
                #{tag}
              </li>
            ))}
          </ul>
          {/* 좁은 카드에서는 비공개 표시가 아랫줄로 내려간다 */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-3.5 text-xs font-semibold text-muted">
            <p className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock size={14} aria-hidden="true" />
              {toDeadlineText(new Date(deadlineAt))}
            </p>
            {isPrivate && (
              <p className="inline-flex items-center gap-1 whitespace-nowrap font-bold text-ink">
                <Lock size={13} aria-hidden="true" />
                비공개
              </p>
            )}
          </div>
        </div>
      </Link>
      {canBookmark && (
        <BookmarkButton problemId={problemId} initialBookmarked={bookmarked} className="absolute top-3 right-3" />
      )}
    </div>
  )
}
