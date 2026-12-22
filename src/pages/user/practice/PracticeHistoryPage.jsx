import { Link, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { PATH, practiceProblemPath, practiceResultPath } from '../../../constants/paths.js'
import { DIFFICULTIES, DIFFICULTY_LABEL, PRACTICE_FIELDS, SUBMISSION_STATUS } from '../../../constants/practice.js'
import { usePracticeSubmissions } from '../../../hooks/usePractice.js'
import PracticeLayout from './components/PracticeLayout.jsx'
import StatusPill from './components/StatusPill.jsx'
import { EmptyView, ErrorView, LoadingView } from './components/StatusView.jsx'
import { formatDateTime } from './utils/practiceFormat.js'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './utils/practiceStyle.js'

// 한 쪽에 보여 줄 풀이 수
const PAGE_SIZE = 10

// 통과 여부 거르기. value는 주소에 남는 글자이고, 서버에는 true/false로 바꿔 보낸다
const PASSED_OPTIONS = [
  { value: '', label: '전체' },
  { value: 'true', label: '통과' },
  { value: 'false', label: '통과 못 함' },
]

const SELECT_STYLE =
  'min-h-10 cursor-pointer rounded-[10px] border border-field bg-surface px-3 text-[13.5px] font-semibold text-ink outline-none focus:border-ink'

// 내 연습 기록 화면 (/practice/submissions)
// 분야·난이도·통과 여부로 거르고, 최신순으로 10개씩 보여 준다
// 거르는 값과 쪽 번호는 주소(?fieldId=1&page=0)에 남겨 새로고침하거나 뒤로 가도 그대로 보이게 한다
export default function PracticeHistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const fieldId = searchParams.get('fieldId') ?? ''
  const difficulty = searchParams.get('difficulty') ?? ''
  const passed = searchParams.get('passed') ?? ''
  const page = Math.max(0, Number(searchParams.get('page')) || 0)

  const isFiltered = Boolean(fieldId || difficulty || passed)

  // 빈 값은 보내지 않는다 (보내지 않으면 서버가 전체로 본다)
  const params = {
    ...(fieldId && { fieldId: Number(fieldId) }),
    ...(difficulty && { difficulty }),
    ...(passed && { passed: passed === 'true' }),
    page,
    size: PAGE_SIZE,
  }
  const submissions = usePracticeSubmissions(params)

  // 거르는 값을 바꾸면 첫 쪽으로 돌아간다
  const updateFilter = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page')
    setSearchParams(next)
  }

  const goToPage = (nextPage) => {
    const next = new URLSearchParams(searchParams)
    if (nextPage > 0) next.set('page', String(nextPage))
    else next.delete('page')
    setSearchParams(next)
  }

  return (
    <PracticeLayout>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">내 연습 기록</h1>
          <p className="mt-1.5 text-[14px] text-muted">내가 푼 연습 문제와 채점 결과를 최신순으로 보여 드려요.</p>
        </div>
        <Link to={PATH.PRACTICE} className={PRIMARY_BUTTON}>
          <Sparkles aria-hidden="true" size={16} />새 문제 풀기
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="filter-field">분야</label>
        <select id="filter-field" value={fieldId} onChange={(e) => updateFilter('fieldId', e.target.value)} className={SELECT_STYLE}>
          <option value="">분야 전체</option>
          {PRACTICE_FIELDS.map(({ id, name }) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-difficulty">난이도</label>
        <select
          id="filter-difficulty"
          value={difficulty}
          onChange={(e) => updateFilter('difficulty', e.target.value)}
          className={SELECT_STYLE}
        >
          <option value="">난이도 전체</option>
          {DIFFICULTIES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-passed">통과 여부</label>
        <select id="filter-passed" value={passed} onChange={(e) => updateFilter('passed', e.target.value)} className={SELECT_STYLE}>
          {PASSED_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{value ? label : '통과 여부 전체'}</option>
          ))}
        </select>

        {isFiltered && (
          <button type="button" onClick={() => setSearchParams({})} className="ml-1 cursor-pointer text-[13px] font-bold text-muted underline">
            필터 초기화
          </button>
        )}
      </div>

      <div className="mt-4">
        {submissions.isPending ? (
          <LoadingView text="기록을 불러오는 중이에요" />
        ) : submissions.isError ? (
          <ErrorView error={submissions.error} onRetry={() => submissions.refetch()} />
        ) : submissions.data.items.length === 0 ? (
          isFiltered ? (
            <EmptyView title="조건에 맞는 기록이 없어요" description="거르는 조건을 바꿔 보세요.">
              <button type="button" onClick={() => setSearchParams({})} className={SECONDARY_BUTTON}>
                필터 초기화
              </button>
            </EmptyView>
          ) : page > 0 ? (
            <EmptyView title="이 쪽에는 기록이 없어요">
              <button type="button" onClick={() => goToPage(0)} className={SECONDARY_BUTTON}>
                첫 쪽으로
              </button>
            </EmptyView>
          ) : (
            <EmptyView title="아직 푼 연습 문제가 없어요" description="문제를 하나 받아 풀어 보면 여기에 기록이 쌓여요.">
              <Link to={PATH.PRACTICE} className={PRIMARY_BUTTON}>
                첫 문제 받기
              </Link>
            </EmptyView>
          )
        ) : (
          <>
            <SubmissionTable items={submissions.data.items} dimmed={submissions.isPlaceholderData} />
            <Pagination
              page={submissions.data.page}
              totalPages={submissions.data.totalPages}
              totalElements={submissions.data.totalElements}
              onChange={goToPage}
              disabled={submissions.isPlaceholderData}
            />
          </>
        )}
      </div>
    </PracticeLayout>
  )
}

// 풀이 목록 표. 제목을 누르면 결과 화면으로 간다
// - dimmed: 다음 쪽을 불러오는 동안 흐리게 보여 준다
function SubmissionTable({ items, dimmed }) {
  return (
    <div className={`relative overflow-x-auto rounded-2xl border border-line bg-surface ${dimmed ? 'opacity-60' : ''}`}>
      <table className="w-full min-w-[720px] border-collapse text-[13.5px]">
        <thead>
          <tr className="border-b border-line bg-canvas text-left text-[12.5px] font-bold text-muted">
            <th scope="col" className="px-4 py-2.5">문제</th>
            <th scope="col" className="px-4 py-2.5">분야</th>
            <th scope="col" className="px-4 py-2.5">난이도</th>
            <th scope="col" className="px-4 py-2.5">결과</th>
            <th scope="col" className="px-4 py-2.5">제출</th>
            <th scope="col" className="px-4 py-2.5"><span className="sr-only">다시 풀기</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.practiceSubmissionId} className="border-b border-line/70 last:border-b-0">
              <td className="max-w-[320px] px-4 py-3">
                <Link to={practiceResultPath(item.practiceSubmissionId)} className="font-bold hover:underline">
                  {item.title}
                </Link>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-label">{item.fieldName}</td>
              <td className="whitespace-nowrap px-4 py-3 text-label">{DIFFICULTY_LABEL[item.difficulty] ?? item.difficulty}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <span className="flex items-center gap-2">
                  <StatusPill status={item.status} passed={item.passed} />
                  {item.status === SUBMISSION_STATUS.DONE && <span className="font-bold">{item.totalScore}점</span>}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDateTime(item.submittedAt)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <Link
                  to={practiceProblemPath(item.practiceProblemId)}
                  className="text-[13px] font-bold text-muted hover:text-ink hover:underline"
                >
                  다시 풀기
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// 쪽 넘기기. page는 0부터 센다
function Pagination({ page, totalPages, totalElements, onChange, disabled }) {
  if (totalPages <= 1) {
    return <p className="mt-3 text-right text-[12.5px] text-muted">모두 {totalElements}개</p>
  }

  return (
    <nav aria-label="쪽 넘기기" className="mt-4 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={disabled || page <= 0}
        aria-label="이전 쪽"
        className={`${SECONDARY_BUTTON} min-h-9 px-2.5`}
      >
        <ChevronLeft aria-hidden="true" size={18} />
      </button>
      <span className="text-[13.5px] font-semibold text-label">
        {page + 1} / {totalPages}
        <span className="ml-2 text-muted">(모두 {totalElements}개)</span>
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages - 1}
        aria-label="다음 쪽"
        className={`${SECONDARY_BUTTON} min-h-9 px-2.5`}
      >
        <ChevronRight aria-hidden="true" size={18} />
      </button>
    </nav>
  )
}
