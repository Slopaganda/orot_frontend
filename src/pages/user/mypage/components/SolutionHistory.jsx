import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { PATH, practiceResultPath } from '../../../../constants/paths.js'
import { DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import { useMySolutions } from '../../../../hooks/useUser.js'
import { toFullDateText } from '../../../../utils/date.js'
import ProblemPagination from '../../problem/components/ProblemPagination.jsx'
import { SOLUTION_TABS, getStatusPill } from '../utils/solutionLabel.js'

// 한 페이지에 보여 줄 줄 수
const PAGE_SIZE = 10

// 안내 칸 (불러오는 중·오류·빈 목록)
function Notice({ children }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center text-sm font-semibold text-muted">{children}</div>
  )
}

// '내 풀이 내역' 칸 (USER-003). 실무·연습 풀이를 최신순으로 보여 준다
// 연습 풀이를 누르면 연습 결과 화면으로 간다. 실무 풀이 상세(SUB-003)는 화면이 생기면 연결한다
export default function SolutionHistory() {
  // type: 고른 탭(null은 전체), page: 0부터 세는 페이지
  const [type, setType] = useState(null)
  const [page, setPage] = useState(0)

  // 전체 탭은 type을 보내지 않는다
  const params = { ...(type && { type }), page, size: PAGE_SIZE }
  const { data, isPending, isError, isPlaceholderData, refetch } = useMySolutions(params)

  // 탭을 바꾸면 첫 페이지부터 본다
  const changeType = (value) => {
    setType(value)
    setPage(0)
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-extrabold">내 풀이 내역</h2>
        <div role="group" aria-label="풀이 종류" className="flex gap-1 rounded-full bg-canvas p-1">
          {SOLUTION_TABS.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={type === value}
              onClick={() => changeType(value)}
              className={`min-h-8 cursor-pointer rounded-full px-3 text-[13px] ${
                type === value ? 'bg-surface font-extrabold text-ink shadow-sm' : 'font-semibold text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isPending ? (
        <Notice>불러오는 중이에요.</Notice>
      ) : isError ? (
        <Notice>
          풀이 내역을 불러오지 못했어요.
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            다시 시도
          </Button>
        </Notice>
      ) : data.items.length === 0 ? (
        <Notice>
          아직 푼 문제가 없어요.
          <span className="flex gap-2">
            <Link to={PATH.PROBLEMS} className="underline underline-offset-4">
              실무 문제 보러 가기
            </Link>
            <Link to={PATH.PRACTICE} className="underline underline-offset-4">
              연습 문제 풀기
            </Link>
          </span>
        </Notice>
      ) : (
        <>
          {/* 탭이나 페이지를 바꿔 새로 불러오는 동안에는 이전 목록을 흐리게 보여 준다 */}
          <ul className={`divide-y divide-line ${isPlaceholderData ? 'opacity-50' : ''}`}>
            {data.items.map((item) => (
              <li key={`${item.type}-${item.submissionId}`}>
                <SolutionRow item={item} />
              </li>
            ))}
          </ul>
          {/* 새 목록을 불러오는 동안은 이전 탭의 페이지 수가 남아 있어서, 그때 누른 페이지는 무시한다 */}
          <ProblemPagination
            page={page}
            totalPages={data.totalPages}
            onChange={(next) => !isPlaceholderData && setPage(next)}
          />
        </>
      )}
    </section>
  )
}

// 풀이 한 줄. 연습 풀이만 결과 화면으로 가는 링크가 된다
// - item: 풀이 내역 응답의 한 줄
function SolutionRow({ item }) {
  const status = getStatusPill(item)
  const isPractice = item.type === 'PRACTICE'

  const body = (
    <>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold text-muted">
          <span>{isPractice ? '연습' : '실무'}</span>
          {isPractice ? (
            <>
              {item.fieldName && <FieldChip name={item.fieldName} />}
              {item.difficulty && <span>{DIFFICULTY_LABEL[item.difficulty] ?? item.difficulty}</span>}
            </>
          ) : (
            item.companyName && <span>· {item.companyName}</span>
          )}
        </div>
        <p className="truncate text-[15px] font-bold text-ink">{item.title}</p>
        <p className="mt-1 text-[12.5px] text-muted tabular-nums">{toFullDateText(new Date(item.activityAt))}</p>
      </div>

      <div className="flex flex-none items-center gap-2.5">
        {/* 채점이 끝난 연습 풀이만 점수가 있다 */}
        {item.totalScore != null && (
          <span className="text-[14px] font-extrabold tabular-nums">{item.totalScore}점</span>
        )}
        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${status.className}`}>{status.label}</span>
        {isPractice && <ChevronRight aria-hidden="true" size={16} className="text-muted" />}
      </div>
    </>
  )

  const rowStyle = 'flex items-center gap-4 py-3.5'

  return isPractice ? (
    <Link to={practiceResultPath(item.submissionId)} className={`${rowStyle} -mx-2 rounded-xl px-2 hover:bg-canvas`}>
      {body}
    </Link>
  ) : (
    <div className={rowStyle}>{body}</div>
  )
}
