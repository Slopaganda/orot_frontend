import { ArrowRight, Clock, Trash2, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { corpProblemDetailPath, corpProblemEditPath } from '../../../../constants/paths.js'
import { toFullDateText } from '../../../../utils/date.js'
import DeleteProblemDialog from './DeleteProblemDialog.jsx'

// 넓은 화면의 칸 너비. 임시 저장은 작성 현황이, 그 밖에는 분야와 답안 수가 들어간다
const DRAFT_COLUMNS = 'lg:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]'
const OTHER_COLUMNS = 'lg:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]'

// 상태별 전체 목록의 표. items는 목록의 문제들, isDraft는 임시 저장 목록인지, onDeleted는 문제를 삭제한 뒤 실행할 동작이다
export default function ProblemTable({ items, isDraft, onDeleted }) {
  // 삭제를 묻고 있는 문제. 없으면 null
  const [deleting, setDeleting] = useState(null)

  // 상태에 맞는 칸 너비 클래스
  const columns = isDraft ? DRAFT_COLUMNS : OTHER_COLUMNS

  // 표 머리 글자. 상태에 따라 다르다
  const heads = isDraft
    ? ['문제', '작성 현황', '마지막 저장', '삭제', '이동']
    : ['문제', '분야', '마감일', '답안', '이동']

  return (
    <div>
      {/* 표 머리 */}
      <div
        role="presentation"
        className={`hidden gap-4 border-b border-line bg-canvas px-6 py-3 text-xs font-extrabold text-muted lg:grid ${columns}`}
      >
        {heads.map((head) => (
          <span key={head}>{head}</span>
        ))}
      </div>

      {/* 문제 목록 */}
      <ul>
        {items.map((problem) => (
          <li key={problem.problemId} className="border-b border-corp-divider last:border-b-0">
            <ProblemRow problem={problem} isDraft={isDraft} columns={columns} onDelete={() => setDeleting(problem)} />
          </li>
        ))}
      </ul>

      {deleting && <DeleteProblemDialog problem={deleting} onClose={() => setDeleting(null)} onDeleted={onDeleted} />}
    </div>
  )
}

// 표의 한 줄. 제목 링크가 줄 전체로 늘어나 줄 어디를 눌러도 이동한다. 임시 저장은 작성 화면으로, 모집 중·마감은 문제 상세로 간다
function ProblemRow({ problem, isDraft, columns, onDelete }) {
  // 지금 보고 있는 전체 목록 주소. 문제 상세에서 뒤로 갈 때 이 목록으로 돌아오게 넘긴다
  const { pathname, search } = useLocation()

  // 임시 저장은 마지막 저장 시각, 그 밖에는 마감 시각
  const dateValue = isDraft ? problem.updatedAt : problem.deadlineAt

  // 화면에 보일 날짜 글자. "2026.12.18 (금) 14:32" 모양으로 만든다
  const dateText = dateValue ? toFullDateText(new Date(dateValue)) : '–'

  return (
    // 줄 전체를 누르면 이동하도록 제목 링크를 줄 크기로 늘린다(after). 삭제 버튼은 링크 밖에 두고 그 위에 띄운다
    <div
      className={`group relative grid gap-x-4 gap-y-2 px-5 py-4 hover:bg-corp-canvas lg:py-3 max-lg:grid-cols-2 lg:items-center lg:px-6 ${columns}`}
    >
      <Link
        to={isDraft ? corpProblemEditPath(problem.problemId) : corpProblemDetailPath(problem.problemId)}
        // 임시 저장 줄은 출제 화면을 나올 때 같은 쪽으로 돌아오도록 쪽 번호(search)까지 보낸다
        state={{ from: isDraft ? `${pathname}${search}` : pathname }}
        className="after:absolute after:inset-0 max-lg:col-span-2"
      >
        <b className="line-clamp-2 text-base leading-snug font-extrabold tracking-[-0.02em] break-keep text-ink">
          {problem.title}
        </b>
      </Link>

      {/* 임시 저장은 작성 현황 막대, 모집 중·마감은 분야 칩을 보여 준다 */}
      {isDraft ? <Progress filled={problem.filledCount} /> : <Fields names={problem.fields} />}

      <span className="inline-flex items-center gap-1.5 text-[13.5px] text-muted max-lg:col-span-2">
        <Clock aria-hidden="true" size={14} className="flex-none text-corp-text-4" />
        {dateText}
        <span className="text-corp-text-4 lg:hidden">{isDraft ? '마지막 저장' : '마감'}</span>
      </span>

      {/* 답안 수 칸. 임시 저장은 이 칸 자체가 없다 */}
      {!isDraft && (
        <span className="inline-flex items-center gap-1 text-[13.5px] font-bold text-muted max-lg:col-span-2">
          <Users aria-hidden="true" size={14} className="text-corp-text-4" />
          <span className="text-corp-text-4 lg:hidden">답안</span>
          {problem.participantCount}
        </span>
      )}

      {/* 삭제 버튼. 임시 저장의 경우에만 보여 준다. 늘어난 링크 위에 띄워서 누르면 이동하지 않고 삭제를 묻는다 */}
      {isDraft && (
        <button
          type="button"
          onClick={onDelete}
          className="relative z-10 inline-flex min-h-10 w-fit cursor-pointer items-center gap-1.5 text-[13px] font-bold text-corp-text-4 hover:text-red-ink max-lg:order-last max-lg:justify-self-end"
        >
          <Trash2 aria-hidden="true" size={15} />
          삭제
        </button>
      )}

      <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-gray-line bg-surface px-4 text-[13px] font-extrabold whitespace-nowrap group-hover:text-corp-navy-hover lg:justify-self-start">
        {isDraft ? '이어 쓰기' : '문제 상세'}
        <ArrowRight aria-hidden="true" size={15} />
      </span>
    </div>
  )
}

// 작성 현황: 3칸 막대와 "N/3 작성"
function Progress({ filled }) {
  if (typeof filled !== 'number') return <span className="max-lg:hidden" />

  return (
    <span className="inline-flex items-center gap-2.5 max-lg:col-span-2">
      <span aria-hidden="true" className="flex gap-1">
        {[0, 1, 2].map((index) => (
          <i key={index} className={`h-1.5 w-7 rounded-full ${index < filled ? 'bg-corp-navy' : 'bg-gray-line'}`} />
        ))}
      </span>
      <span className="text-[13px] font-bold text-muted">{filled}/3 작성</span>
    </span>
  )
}

// 분야 알약들. 분야가 없으면 빈 칸으로 둔다
function Fields({ names }) {
  return (
    <span className="flex flex-wrap gap-1.5 max-lg:col-span-2">
      {(names ?? []).map((name) => (
        <FieldChip key={name} name={name} />
      ))}
    </span>
  )
}
