import { ChevronRight } from 'lucide-react'
import { toFullDateText } from '../../../../utils/date.js'

// 상태별 알약 문구와 색
const STATUS = {
  OPEN: { label: '모집 중', pill: 'bg-green-bg text-green-ink' },
  CLOSED: { label: '모집 마감', pill: 'bg-blue-bg text-blue-ink' },
  DRAFT: { label: '임시 저장', pill: 'bg-gray-bg text-gray-ink' },
}

// 표의 칸 너비. 큰 화면은 15 : 40 : 20 : 10 : 15로 나눈다. 머리글과 각 줄이 같이 쓴다
const COLUMNS =
  'sm:grid-cols-[84px_minmax(0,1fr)_150px_44px_104px] sm:gap-x-3.5 lg:grid-cols-[minmax(0,12fr)_minmax(0,40fr)_minmax(0,25fr)_minmax(0,08fr)_minmax(0,15fr)] lg:gap-x-4'

// 상태에 따라 다음 할 일 버튼 문구와 모양을 고른다. 화면이 생기기 전까지 누르면 아무 일도 없다
function getAction(problem) {
  if (problem.status === 'OPEN') return { label: '문제 보기', primary: false }
  if (problem.status === 'DRAFT') return { label: '이어 쓰기', primary: false }
  return { label: '답안 검토', primary: true }
}

// 출제한 문제 표. items는 목록 한 쪽이다
export default function ProblemTable({ items }) {
  return (
    <div className="overflow-x-auto rounded-[20px] border border-gray-line bg-surface">
      <div className="sm:min-w-125">
        <div
          className={`hidden sm:grid ${COLUMNS} bg-corp-canvas px-5 py-3 lg:px-6 text-[13px] font-bold text-corp-text-4`}
        >
          <span>상태</span>
          <span>문제</span>
          <span>마감 · 저장</span>
          <span className="text-center">답안</span>
          <span>다음 할 일</span>
        </div>

        {items.map((problem) => {
          const status = STATUS[problem.status]
          const action = getAction(problem)
          const isDraft = problem.status === 'DRAFT'
          // 임시 저장은 마지막 저장 시각, 그 밖에는 마감 시각을 보여 준다
          const dateValue = isDraft ? problem.updatedAt : problem.deadlineAt
          return (
            <div
              key={problem.problemId}
              className={`${COLUMNS} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-2 border-t border-corp-divider p-4 sm:px-5 lg:px-6`}
            >
              {/* 모바일은 상태 · 답안 / 제목 / 날짜 · 버튼 순서로 쌓는다. order는 모바일에서만 쓴다 */}
              <span
                className={`order-1 justify-self-start rounded-full px-2.75 py-1.25 text-[13px] font-extrabold whitespace-nowrap sm:order-none ${status.pill}`}
              >
                {status.label}
              </span>
              <b className="order-3 col-span-2 line-clamp-2 text-[15.5px] font-extrabold tracking-[-0.02em] sm:order-none sm:col-span-1 sm:line-clamp-1">
                {problem.title}
              </b>
              <span className="order-4 text-[13px] text-muted sm:order-none lg:text-sm">
                <span className="whitespace-nowrap">{dateValue ? toFullDateText(new Date(dateValue)) : '–'}</span>{' '}
                <span className="text-corp-text-4">{isDraft ? '저장' : '마감'}</span>
              </span>
              <span className="order-2 text-right text-sm font-semibold text-muted sm:order-none sm:text-center">
                <span className="text-[13px] text-corp-text-4 sm:hidden">답안 </span>
                {isDraft ? '–' : problem.participantCount}
              </span>
              <button
                type="button"
                className={`order-5 inline-flex min-h-9 cursor-pointer items-center gap-1 justify-self-end rounded-[10px] border px-3 text-[13px] font-extrabold whitespace-nowrap sm:order-none sm:min-h-9.5 sm:justify-self-start sm:px-3.5 sm:text-sm ${
                  action.primary ? 'border-corp-navy bg-corp-navy text-surface' : 'border-line bg-surface text-ink'
                }`}
              >
                {action.label}
                <ChevronRight aria-hidden="true" size={15} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
