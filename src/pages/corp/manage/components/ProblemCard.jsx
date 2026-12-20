import { ChevronRight, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { corpProblemEditPath } from '../../../../constants/paths.js'
import { toFullDateText } from '../../../../utils/date.js'

// 열 안의 문제 카드 한 장. problem은 목록의 한 건이고, className으로 상태별 배경색을 받는다
export default function ProblemCard({ problem, className: tone = '' }) {
  // 임시 저장 문제인지. 보여 주는 날짜와 눌렀을 때 동작이 달라진다
  const isDraft = problem.status === 'DRAFT'

  // 임시 저장은 마지막 저장 시각, 그 밖에는 마감 시각을 보여 준다
  const dateValue = isDraft ? problem.updatedAt : problem.deadlineAt

  // 화면에 쓸 날짜 글자. 값이 없으면 '–'
  const dateText = dateValue ? toFullDateText(new Date(dateValue)) : '–'

  // 카드 안쪽. 링크일 때와 아닐 때 같은 내용을 쓰려고 따로 만든다
  const body = (
    <>
      {/* 제목은 두 줄까지 보이고 넘치면 말줄임 */}
      <b className="line-clamp-2 text-[17px] leading-snug font-extrabold tracking-[-0.02em] break-keep group-hover:text-corp-navy-hover">
        {problem.title}
      </b>
      <span className="flex items-center justify-between gap-2 text-[13.5px] text-corp-text-4">
        {/* 날짜와 답안 수. 임시 저장은 아직 답안이 없어서 답안 수를 보여 주지 않는다 */}
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span>
            {dateText} {isDraft ? '마지막 저장' : '마감'}
          </span>
          {!isDraft && (
            <span className="inline-flex items-center gap-1 font-bold text-muted">
              <Users aria-hidden="true" size={13} />
              답안 {problem.participantCount}
            </span>
          )}
        </span>
        {/* 누를 수 있는 카드(임시 저장)에만 화살표를 둔다 */}
        {isDraft && <ChevronRight aria-hidden="true" size={18} className="flex-none group-hover:text-corp-navy" />}
      </span>
    </>
  )

  // 카드 모양. group은 안쪽 제목·화살표가 카드에 마우스를 올렸을 때 색이 바뀌게 한다
  const className = `group flex flex-col gap-3 rounded-2xl p-5 ${tone}`

  // 임시 저장: 문제 출제 화면으로 이어 쓰러 간다
  if (isDraft) {
    return (
      <Link to={corpProblemEditPath(problem.problemId)} className={`${className} hover:brightness-97`}>
        {body}
      </Link>
    )
  }

  // 모집 중·마감: 아직 이동할 화면이 없어 누를 수 없다
  return <div className={className}>{body}</div>
}
