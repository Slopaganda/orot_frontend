import companyImage from '../../../../assets/company-sample.svg'
import { toDday } from '../utils/problemForm.js'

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
  const { visibility, timeLimit, deadlineDate, deadlineTime } = settings

  return (
    <>
      <b className="text-sm">목록에서 이렇게 보여요</b>

      <article className="mt-4 overflow-hidden rounded-2xl border border-line">
        {/* 위: 사진, 공개 방식, 남은 날 */}
        <div className="relative flex h-36.25 items-start justify-between p-3">
          {/* 임시 회사 사진. 기업 사진을 올리는 기능이 생기면 바꾼다 */}
          <img src={companyImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <span className="relative rounded-full bg-surface px-2.5 py-1 text-xs font-bold">
            {visibility === 'private' ? `비공개 · ${timeLimit}분` : '공개'}
          </span>
          {deadlineDate && (
            <span className="relative rounded-full bg-rust px-2.5 py-1 text-xs font-bold text-surface">{toDday(deadlineDate)}</span>
          )}
        </div>
        {/* 아래: 분야, 제목, 마감일, 태그 */}
        <div className="p-3.5">
          <p className="text-xs font-bold text-point">{fieldNames.join(' · ')}</p>
          <h3 className="mt-1 text-sm font-extrabold">{title}</h3>
          <p className="mt-1 text-xs text-muted">{deadlineDate ? toDeadlineText(deadlineDate, deadlineTime) : '마감일 미정'}</p>
          <ul className="mt-2 flex flex-wrap gap-1">
            {tags.map((tag) => (
              <li key={tag} className="rounded-full bg-point-light px-2 py-0.5 text-[10.5px] font-semibold text-point">
                # {tag}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  )
}
