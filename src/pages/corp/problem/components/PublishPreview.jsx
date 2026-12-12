import { Clock, ImageIcon, Lock } from 'lucide-react'

// 요일 이름. Date의 getDay()가 0(일요일)부터라 순서를 맞춘다
const DAYS = ['일', '월', '화', '수', '목', '금', '토']

// '12.20 (일) 18:00 마감'
function toDeadlineText(deadlineDate, deadlineTime) {
  const [, month, day] = deadlineDate.split('-')
  const weekday = DAYS[new Date(`${deadlineDate}T00:00:00`).getDay()]
  return `${month}.${day} (${weekday}) ${deadlineTime} 마감`
}

// 3단계 ③: 참여자의 문제 목록에서 어떻게 보이는지 미리 보여 준다
// - form: 모든 단계의 입력값. 여기서는 title, fieldNames, tags, settings만 보여 준다
export default function PublishPreview({ form }) {
  const { title, fieldNames, tags, settings } = form
  const { visibility, deadlineDate, deadlineTime } = settings

  return (
    <>
      <b className="text-sm">목록에서 이렇게 보여요</b>

      <article className="mt-4 overflow-hidden rounded-2xl border border-line">
        {/* 위: 임시 사진 자리, 공개 방식, 분야. 기업 사진을 올리는 기능이 생기면 바꾼다 */}
        <div className="relative flex aspect-16/7.7 items-center justify-center bg-line text-muted">
          <ImageIcon size={40} strokeWidth={1.5} aria-hidden="true" />
          {visibility === 'private' && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-bold">
              <Lock size={12} aria-hidden="true" />
              비공개
            </span>
          )}
          {fieldNames[0] && (
            <span className="absolute bottom-3 left-3 rounded-full bg-surface px-2.5 py-1 text-xs font-extrabold text-point">
              {fieldNames[0]}
            </span>
          )}
        </div>
        {/* 아래: 기업명, 제목, 태그, 마감일과 참여 수 */}
        <div className="p-3.5">
          {/* 기업명은 아직 폼에 없어서 임시로 적는다 */}
          <p className="text-xs font-bold text-muted">내 기업</p>
          <h3 className="mt-1 text-sm font-extrabold">{title}</h3>
          <ul className="mt-3 flex gap-1.5 overflow-hidden">
            {tags.slice(0, 3).map((tag) => (
              <li key={tag} className="shrink-0 rounded-full bg-canvas px-2.5 py-1 text-xs font-bold">
                #{tag}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} aria-hidden="true" />
              {deadlineDate ? toDeadlineText(deadlineDate, deadlineTime) : '마감일 미정'}
            </span>
            <span>참여 0명</span>
          </div>
        </div>
      </article>
    </>
  )
}
