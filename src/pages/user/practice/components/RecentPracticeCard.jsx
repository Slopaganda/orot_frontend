import { ChevronRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATH, practiceResultPath } from '../../../../constants/paths.js'
import { DIFFICULTY_LABEL, SUBMISSION_STATUS } from '../../../../constants/practice.js'
import { usePracticeSubmissions } from '../../../../hooks/usePractice.js'
import SolutionRow from '../../mypage/components/solutions/SolutionRow.jsx'
import StatusPill from './StatusPill.jsx'

// 보여 줄 최근 기록 수
const RECENT_COUNT = 10

// 칸 안에 보이는 안내 글. 불러오는 중·오류·기록 없음에서 쓴다
function Note({ children }) {
  return <p className="px-5 py-10 text-center text-[13.5px] font-semibold break-keep text-muted">{children}</p>
}

// 시작 화면 오른쪽 칸. 최근에 푼 연습 기록 몇 개를 마이페이지처럼 이중 테두리 안에 보여 주고, 누르면 그 결과로 간다
export default function RecentPracticeCard() {
  // 최근 기록 불러오기
  const { data, isPending, isError } = usePracticeSubmissions({ page: 0, size: RECENT_COUNT })

  return (
    <section
      aria-labelledby="recent-practice-title"
      className="rounded-[22px] bg-surface p-3 shadow-md ring-1 ring-ink/5 lg:flex lg:min-h-0 lg:flex-col"
    >
      <div className="rounded-[20px] bg-canvas p-5 lg:flex lg:min-h-0 lg:flex-col">
        <div className="flex items-center justify-between gap-3">
          <h2 id="recent-practice-title" className="flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em]">
            <Clock aria-hidden="true" size={20} />
            최근 연습 기록
          </h2>
          <Link
            to={`${PATH.MYPAGE}?tab=practice`}
            className="flex items-center text-[13px] font-bold text-muted outline-ink hover:text-ink focus-visible:outline-2"
          >
            전체 보기
            <ChevronRight aria-hidden="true" size={15} />
          </Link>
        </div>

        {/* 기록 목록. 회색 바탕 위에 흰 판으로 올린다. PC에서 길면 이 안만 스크롤한다 */}
        <div className="relative mt-3.5 overflow-hidden rounded-2xl bg-surface scrollbar-card lg:min-h-0 lg:overflow-y-auto">
          {isPending && <Note>연습 기록을 불러오는 중이에요.</Note>}
          {isError && <Note>연습 기록을 불러오지 못했어요.</Note>}
          {data && data.items.length === 0 && <Note>아직 푼 연습 문제가 없어요. 첫 문제를 받아 보세요.</Note>}

          {data && data.items.length > 0 && (
            <ul className="divide-y divide-line">
              {data.items.map(({ practiceSubmissionId, title, fieldName, difficulty, status, passed, totalScore }) => (
                <SolutionRow
                  key={practiceSubmissionId}
                  to={practiceResultPath(practiceSubmissionId)}
                  title={title}
                  fieldNames={[fieldName]}
                  extra={DIFFICULTY_LABEL[difficulty] ?? difficulty}
                >
                  {/* 채점 결과. 점수는 채점이 끝났을 때만 보여 준다 */}
                  <span className="flex items-center gap-2">
                    <StatusPill status={status} passed={passed} />
                    {status === SUBMISSION_STATUS.DONE && <span>{totalScore}점</span>}
                  </span>
                </SolutionRow>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
