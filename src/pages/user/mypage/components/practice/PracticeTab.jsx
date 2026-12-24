import { Send } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import Pagination from '../../../../../components/ui/Pagination.jsx'
import { PATH, practiceResultPath } from '../../../../../constants/paths.js'
import { DIFFICULTY_LABEL, PASSED_TABS, SUBMISSION_STATUS } from '../../../../../constants/practice.js'
import { usePracticeSubmissions } from '../../../../../hooks/usePractice.js'
import { toFullDateText } from '../../../../../utils/date.js'
import StatusPill from '../../../practice/components/StatusPill.jsx'
import SolutionRow from '../solutions/SolutionRow.jsx'
import PracticePassedTabs from './PracticePassedTabs.jsx'
import PracticeToolbar from './PracticeToolbar.jsx'

// 화면의 한 쪽에 보여 줄 줄 수
const PAGE_SIZE = 10

// 마이페이지 '연습 기록' 탭. 실무 풀이 내역(SolutionList)과 같은 모양으로 보여 준다
export default function PracticeTab() {
  // 화면 이동
  const navigate = useNavigate()

  // 고른 통과 여부(true·false·'error')와 분야. 빈 글자면 전체
  const [passed, setPassed] = useState('')
  const [fieldId, setFieldId] = useState('')

  // 지금 페이지(0부터)
  const [page, setPage] = useState(0)

  // 연습 기록 불러오기
  const { data, isPending, isError, isPlaceholderData, refetch } = usePracticeSubmissions({
    // false도 보내야 하므로 빈 글자일 때만 뺀다. 오류는 서버가 아직 거르지 못해 status만 함께 보낸다
    passed: passed === '' || passed === 'error' ? undefined : passed,
    status: passed === 'error' ? SUBMISSION_STATUS.FAILED : undefined,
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
  if (data.totalElements === 0 && passed === '' && !fieldId && !isPlaceholderData) {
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

  // 오류 탭은 서버가 상태로 거르기 전까지 받은 쪽 안에서 오류만 남긴다
  const rows = passed === 'error' ? data.items.filter((item) => item.status === SUBMISSION_STATUS.FAILED) : data.items

  // 거르는 조건이 바뀌면 첫 페이지부터 본다
  const handlePassedChange = (value) => {
    setPassed(value)
    setPage(0)
  }
  const handleFieldChange = (value) => {
    setFieldId(value)
    setPage(0)
  }

  return (
    // 넓은 화면에서는 목록만큼 늘어나다가, 남은 화면 높이(화면 - 헤더·제목·여백 13.625rem)를 넘으면 목록만 스크롤한다
    <section
      aria-label="연습 기록"
      className="flex flex-col lg:max-h-[max(24rem,calc(100dvh-13.625rem))] rounded-[22px] bg-surface p-3 shadow-md ring-1 ring-ink/5"
    >
      <div className="flex min-h-0 flex-col rounded-[20px] bg-canvas p-5">
        {/* 목록 제목과 전체 개수 */}
        <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-[-0.02em]">
          연습 기록
          {/* 오류 탭은 서버가 거르지 못해 전체 개수가 오류 개수가 아니라서 보여 주지 않는다 */}
          {passed !== 'error' && <span className="tabular-nums">{data.totalElements}개</span>}
        </h2>

        {/* 통과 여부 탭(왼쪽)과 분야 칩(오른쪽). 한 줄 아래에 선을 긋고, 좁으면 칩이 아랫줄로 내려간다 */}
        <div className="mt-3.5 flex min-h-[46px] flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line">
          <PracticePassedTabs value={passed} onChange={handlePassedChange} panelId="practice-list" />
          <PracticeToolbar fieldId={fieldId} onFieldChange={handleFieldChange} />
        </div>

        {/* 연습 기록 목록. 조건이나 페이지가 바뀌면 스크롤이 맨 위로 간다. 더 있는 것을 알도록 스크롤 막대를 늘 보여 준다 */}
        <div
          id="practice-list"
          role="tabpanel"
          aria-labelledby={`practice-passed-tab-${PASSED_TABS.find((tab) => tab.value === passed).label}`}
          key={`${passed}-${fieldId}-${page}`}
          className={`mt-3.5 flex min-h-0 flex-col scrollbar-card lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl ${rows.length > 0 ? 'lg:bg-surface' : ''}`}
        >
          {rows.length === 0 ? (
            <Message>
              {passed === 'error'
                ? '이 쪽에는 평가 오류 기록이 없어요. 다른 쪽도 확인해 보세요.'
                : '조건에 맞는 기록이 없어요.'}
            </Message>
          ) : (
            <ul className="shrink-0 divide-y divide-line overflow-hidden rounded-2xl bg-surface">
              {rows.map(renderPracticeRow)}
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
      meta={
        <span className="flex items-center gap-1.5">
          <Send aria-hidden="true" size={13} />
          {toFullDateText(new Date(submittedAt))} 제출
        </span>
      }
      fieldNames={[fieldName]}
      // 난이도 칸
      extra={DIFFICULTY_LABEL[difficulty] ?? difficulty}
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
