import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import Pagination from '../../../../../components/ui/Pagination.jsx'
import { PATH, practiceResultPath } from '../../../../../constants/paths.js'
import { DIFFICULTY_LABEL, SUBMISSION_STATUS } from '../../../../../constants/practice.js'
import { usePracticeSubmissions } from '../../../../../hooks/usePractice.js'
import { toShortDateText } from '../../../../../utils/date.js'
import StatusPill from '../../../practice/components/StatusPill.jsx'
import SolutionRow from '../solutions/SolutionRow.jsx'
import PracticeToolbar from './PracticeToolbar.jsx'

// 화면의 한 쪽에 보여 줄 줄 수
const PAGE_SIZE = 10

// 마이페이지 '연습 기록' 탭. 실무 풀이 내역(SolutionList)과 같은 모양으로 보여 준다
export default function PracticeTab() {
  // 화면 이동
  const navigate = useNavigate()

  // 고른 난이도, 통과 여부(true·false), 분야. 빈 글자면 전체
  const [difficulty, setDifficulty] = useState('')
  const [passed, setPassed] = useState('')
  const [fieldId, setFieldId] = useState('')

  // 지금 페이지(0부터)
  const [page, setPage] = useState(0)

  // 연습 기록 불러오기
  const { data, isPending, isError, isPlaceholderData, refetch } = usePracticeSubmissions({
    difficulty: difficulty || undefined,
    // false도 보내야 하므로 빈 글자일 때만 뺀다
    passed: passed === '' ? undefined : passed,
    fieldId: fieldId || undefined,
    page,
    size: PAGE_SIZE,
  })

  if (isPending) return <Message>연습 기록을 불러오는 중이에요.</Message>

  // 받아 둔 목록이 있으면 다시 불러오기가 실패해도 그대로 보여 준다
  if (isError && !data) {
    return (
      <Message>
        <p>연습 기록을 불러오지 못했어요.</p>
        <Button variant="outline" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </Message>
    )
  }

  // 기록이 하나도 없을 때. 조건에 맞는 기록이 없는 것과 따로 안내한다
  if (data.totalElements === 0 && !difficulty && passed === '' && !fieldId && !isPlaceholderData) {
    return (
      <Message>
        <p className="text-base font-extrabold text-ink">아직 푼 연습 문제가 없어요</p>
        <p className="break-keep">연습 문제를 풀면 채점 결과가 여기에 모여요.</p>
        <Button variant="outline" onClick={() => navigate(PATH.PRACTICE)}>
          연습 문제 풀러 가기
        </Button>
      </Message>
    )
  }

  // 거르는 조건이 바뀌면 첫 페이지부터 본다
  const handleDifficultyChange = (value) => {
    setDifficulty(value)
    setPage(0)
  }
  const handlePassedChange = (value) => {
    setPassed(value)
    setPage(0)
  }
  const handleFieldChange = (value) => {
    setFieldId(value)
    setPage(0)
  }

  return (
    // 넓은 화면에서는 목록만큼 늘어나다가, 남은 화면 높이(화면 - 헤더·제목·여백 12.5rem)를 넘으면 목록만 스크롤한다
    <section
      aria-label="연습 기록"
      className="flex flex-col lg:max-h-[max(24rem,calc(100dvh-12.5rem))] rounded-[26px] bg-surface p-3 shadow-[0_30px_70px_rgba(30,47,102,0.1)] ring-1 ring-ink/5"
    >
      <div className="flex min-h-0 flex-col rounded-[20px] bg-canvas p-5">
        {/* 목록 제목과 전체 개수 */}
        <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-[-0.02em]">
          연습 기록
          <span className="tabular-nums">{data.totalElements}개</span>
        </h2>

        {/* 분야, 난이도, 통과 여부 칩 */}
        <div className="mt-3.5">
          <PracticeToolbar
            difficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            passed={passed}
            onPassedChange={handlePassedChange}
            fieldId={fieldId}
            onFieldChange={handleFieldChange}
          />
        </div>

        {/* 연습 기록 목록. 조건이나 페이지가 바뀌면 스크롤이 맨 위로 간다 */}
        <div
          key={`${difficulty}-${passed}-${fieldId}-${page}`}
          className="mt-3.5 flex min-h-0 flex-col lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl"
        >
          {data.items.length === 0 ? (
            <Message>조건에 맞는 기록이 없어요.</Message>
          ) : (
            <ul className="shrink-0 divide-y divide-line overflow-hidden rounded-2xl bg-surface">
              {data.items.map(renderPracticeRow)}
            </ul>
          )}
        </div>

        {/* 페이지 번호. 이전 목록을 보여 주는 동안에는 눌러도 무시한다 */}
        <Pagination page={page} totalPages={data.totalPages} onChange={(next) => !isPlaceholderData && setPage(next)} />
      </div>
    </section>
  )
}

// 연습 풀이 한 건을 한 줄로 그린다
function renderPracticeRow({
  practiceSubmissionId,
  title,
  fieldName,
  difficulty,
  status,
  passed,
  totalScore,
  submittedAt,
}) {
  return (
    <SolutionRow
      key={practiceSubmissionId}
      to={practiceResultPath(practiceSubmissionId)}
      title={title}
      meta={`${DIFFICULTY_LABEL[difficulty] ?? difficulty} · ${toShortDateText(new Date(submittedAt))} 제출`}
      fieldNames={[fieldName]}
      actionText="결과 보기"
    >
      {/* 채점 결과. 점수는 채점이 끝났을 때만 보여 준다 */}
      <span className="flex items-center gap-2">
        <StatusPill status={status} passed={passed} />
        {status === SUBMISSION_STATUS.DONE && <span>{totalScore}점</span>}
      </span>
    </SolutionRow>
  )
}
