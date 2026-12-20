import { Link } from 'react-router-dom'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { corpAnswerPath } from '../../../../constants/paths.js'
import { toFullDateText } from '../../../../utils/date.js'
import ReviewStateBadge from './ReviewStateBadge.jsx'

const COLUMNS = 'lg:grid-cols-[6rem_9rem_minmax(0,1fr)_11rem_3.5rem_4.5rem_6rem]'
const HEADS = ['상태', '분야', '문제', '마감일', '제출', '통과', '연락처 요청']

// 답안 검토 게시판. 줄을 누르면 그 문제의 답안 검토 상세로 간다
export default function AnswerTable({ items }) {
  return (
    <div>
      <div
        aria-hidden="true"
        className={`hidden gap-4 border-b border-corp-divider px-6 py-3 text-xs font-extrabold text-corp-text-4 lg:grid ${COLUMNS}`}
      >
        {HEADS.map((head) => (
          <span key={head}>{head}</span>
        ))}
      </div>
      <ul>
        {items.map((item) => (
          <li key={item.problemId} className="border-b border-corp-divider last:border-b-0">
            <AnswerRow item={item} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function AnswerRow({ item }) {
  const evaluating = item.reviewState === 'EVALUATING'
  const left = item.passCount - item.contactCount

  return (
    <Link
      to={corpAnswerPath(item.problemId)}
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 text-[13.5px] text-muted hover:bg-corp-canvas lg:grid lg:px-6 ${COLUMNS}`}
    >
      <span>
        <ReviewStateBadge state={item.reviewState} />
      </span>
      <span className="flex flex-wrap gap-1.5">
        {item.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </span>
      <b className="line-clamp-2 text-base leading-snug font-extrabold tracking-[-0.02em] text-ink max-lg:w-full">
        {item.title}
      </b>
      <span className="tabular-nums max-lg:w-full">
        {toFullDateText(new Date(item.deadlineAt))}
        <span className="lg:hidden"> 마감</span>
      </span>
      <Count label="제출">{item.submissionCount}</Count>
      <Count label="통과">{evaluating ? '평가 중' : item.passCount}</Count>
      <Count label="연락처 요청">
        {evaluating ? '–' : item.contactCount}
        {!evaluating && item.passCount > 0 && (
          <span className="text-xs font-semibold text-corp-text-4 max-lg:ml-1 lg:block">
            {left > 0 ? `남은 ${left}` : '모두 요청'}
          </span>
        )}
      </Count>
    </Link>
  )
}

function Count({ label, children }) {
  return (
    <span className="font-bold text-ink tabular-nums">
      <span className="mr-1 font-semibold text-corp-text-4 lg:sr-only">{label}</span>
      {children}
    </span>
  )
}
