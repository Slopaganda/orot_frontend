import { Link, useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import FilterSelect from '../../../components/ui/FilterSelect.jsx'
import Message from '../../../components/ui/Message.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { PATH } from '../../../constants/paths.js'
import { useAnswerReviews } from '../../../hooks/useAnswerReviews.js'
import AnswerTable from './components/AnswerTable.jsx'
import { REVIEW_FILTERS, SORT_OPTIONS } from './utils/reviewOptions.js'

const PAGE_SIZE = 10

const pickValue = (options, value) => (options.some((option) => option.value === value) ? value : options[0].value)

// 기업 답안 검토 목록. 필터, 정렬, 페이지는 주소에 두어 뒤로 가기를 해도 유지된다
export default function AnswerListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const review = pickValue(REVIEW_FILTERS, searchParams.get('review'))
  const sort = pickValue(SORT_OPTIONS, searchParams.get('sort'))
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 0

  const { data, isPending, isError, isPlaceholderData, refetch } = useAnswerReviews({
    review,
    sort,
    page,
    size: PAGE_SIZE,
  })

  const changeParams = (next) => setSearchParams({ review, sort, page: 0, ...next })

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 목록 카드가 길어지면 카드 안에서 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-120">
      <h1 className="mt-3 text-2xl font-extrabold tracking-[-0.03em]">답안 검토</h1>
      <p className="mt-1 text-sm text-muted">AI 1차 평가를 통과한 답안을 검토해 보세요</p>

      {isPending && <Message>답안 검토 목록을 불러오는 중이에요.</Message>}

      {isError && (
        <Message>
          <p>답안 검토 목록을 불러오지 못했어요.</p>
          <Button onClick={() => refetch()}>다시 불러오기</Button>
        </Message>
      )}

      {data && (
        <>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <SummaryCard label="통과 답안" value={data.summary.passTotal} unit="개" />
            <SummaryCard label="AI 평가 중인 문제" value={data.summary.evaluatingCount} unit="개" />
          </dl>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="검토 상태" className="flex flex-wrap gap-2">
              {REVIEW_FILTERS.map(({ value, label, countKey }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={review === value}
                  onClick={() => changeParams({ review: value })}
                  className="min-h-9 cursor-pointer rounded-lg border border-gray-line bg-surface px-3.5 text-[13px] font-extrabold text-muted hover:text-ink aria-pressed:border-corp-navy aria-pressed:bg-corp-navy aria-pressed:text-surface"
                >
                  {label} {data.counts[countKey]}
                </button>
              ))}
            </div>
            <FilterSelect
              label="정렬"
              options={SORT_OPTIONS}
              value={sort}
              onChange={(value) => changeParams({ sort: value })}
            />
          </div>

          {data.items.length > 0 ? (
            <section
              aria-label="마감된 문제"
              className={`mt-4 overflow-hidden rounded-3xl border border-gray-line bg-surface lg:flex lg:min-h-0 lg:flex-col ${isPlaceholderData ? 'opacity-50' : ''}`}
            >
              <AnswerTable items={data.items} />
            </section>
          ) : (
            <EmptyMessage data={data} onFirstPage={() => changeParams({})} />
          )}

          <Pagination page={page} totalPages={data.totalPages} onChange={(next) => changeParams({ page: next })} />
        </>
      )}
    </div>
  )
}

function SummaryCard({ label, value, unit }) {
  return (
    <div className="rounded-2xl border border-gray-line bg-surface px-5 py-4">
      <dt className="text-[13px] font-bold text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-extrabold tabular-nums">
        {value}
        <span className="ml-0.5 text-sm font-bold text-muted">{unit}</span>
      </dd>
    </div>
  )
}

function EmptyMessage({ data, onFirstPage }) {
  if (data.counts.all === 0) {
    return (
      <Message>
        <p>아직 마감된 문제가 없어요</p>
        <Link to={PATH.CORP_PROBLEM} className="font-bold text-ink underline underline-offset-4">
          문제 관리로 가기
        </Link>
      </Message>
    )
  }
  if (data.totalElements > 0) {
    return (
      <Message>
        <p>이 페이지에는 문제가 없어요</p>
        <Button variant="outline" onClick={onFirstPage}>
          첫 페이지로
        </Button>
      </Message>
    )
  }
  return <Message>이 상태의 문제가 없어요</Message>
}
