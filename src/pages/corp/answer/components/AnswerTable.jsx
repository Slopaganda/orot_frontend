import { ArrowRight, Clock, UserCheck, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { corpAnswerPath } from '../../../../constants/paths.js'
import { toFullDateText } from '../../../../utils/date.js'
import ReviewStateBadge from './ReviewStateBadge.jsx'

const COLUMNS =
  'lg:grid-cols-[minmax(0,10fr)_minmax(0,35fr)_minmax(0,20fr)_minmax(0,15fr)_minmax(0,5fr)_minmax(0,5fr)_minmax(0,10fr)]'
const HEADS = ['상태', '문제', '분야', '마감일', '제출', '통과', '이동']

// 답안 검토 게시판. 줄을 누르면 그 문제의 답안 검토 상세로 간다
export default function AnswerTable({ items }) {
  return (
    <div className="lg:flex lg:min-h-0 lg:flex-col">
      <div
        aria-hidden="true"
        className={`hidden flex-none gap-4 border-b border-line bg-canvas px-6 py-3 text-xs font-extrabold text-muted lg:grid ${COLUMNS}`}
      >
        {HEADS.map((head) => (
          <span key={head}>{head}</span>
        ))}
      </div>
      {/* 줄이 많으면 머리글은 두고 줄만 스크롤한다 */}
      <ul className="lg:min-h-0 lg:overflow-y-auto">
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
  // 지금 목록 주소(필터·정렬·페이지 포함). 상세에서 돌아올 때 그대로 쓴다
  const { pathname, search } = useLocation()
  const evaluating = item.reviewState === 'EVALUATING'

  return (
    <Link
      to={corpAnswerPath(item.problemId)}
      state={{ from: `${pathname}${search}` }}
      className={`group flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 text-[13.5px] text-muted hover:bg-corp-canvas lg:grid lg:px-6 lg:py-3 ${COLUMNS}`}
    >
      <span>
        <ReviewStateBadge state={item.reviewState} />
      </span>
      <b className="line-clamp-2 text-base leading-snug font-extrabold tracking-[-0.02em] text-ink max-lg:w-full">
        {item.title}
      </b>
      <span className="flex flex-wrap gap-1.5">
        {item.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </span>
      {/* 마감일: 시계 아이콘과 날짜 */}
      <span className="inline-flex items-center gap-1.5 tabular-nums max-lg:w-full">
        <Clock aria-hidden="true" size={14} className="flex-none text-corp-text-4" />
        {toFullDateText(new Date(item.deadlineAt))}
        <span className="text-corp-text-4 lg:hidden">마감</span>
      </span>
      <Count label="제출" icon={Users}>
        {item.submissionCount}
      </Count>
      <Count label="통과" icon={UserCheck}>
        {evaluating ? '-' : item.passCount}
      </Count>

      {/* 이동 버튼. 줄 전체가 링크라서 보이기만 한다 */}
      <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-gray-line bg-surface px-4 text-[13px] font-extrabold whitespace-nowrap group-hover:text-corp-navy-hover">
        문제 상세
        <ArrowRight aria-hidden="true" size={15} />
      </span>
    </Link>
  )
}

function Count({ label, icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 font-bold text-muted tabular-nums">
      <Icon aria-hidden="true" size={14} className="flex-none text-corp-text-4" />
      <span className="font-semibold text-corp-text-4 lg:sr-only">{label}</span>
      {children}
    </span>
  )
}
