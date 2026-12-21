import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import Pagination from '../../../../../components/ui/Pagination.jsx'
import { useMySolutions } from '../../../../../hooks/useUser.js'
import SolutionToolbar from './SolutionToolbar.jsx'

// 화면의 한 쪽에 보여 줄 줄 수
const PAGE_SIZE = 10

// 풀이 내역 탭 네 개가 함께 쓰는 목록
export default function SolutionList({ title, status, empty, renderRow }) {
  // 화면 이동
  const navigate = useNavigate()

  // 검색한 말. 엔터를 눌렀을 때 바뀐다
  const [keyword, setKeyword] = useState('')

  // 고른 분야. 빈 글자면 전체
  const [field, setField] = useState('')

  // 지금 페이지(0부터)
  const [page, setPage] = useState(0)

  // 풀이 목록 불러오기
  const { data, isPending, isError, isPlaceholderData, refetch } = useMySolutions({
    status,
    keyword: keyword || undefined,
    field: field || undefined,
    page,
    size: PAGE_SIZE,
  })

  if (isPending) return <Message>풀이 내역을 불러오는 중이에요.</Message>

  // 받아 둔 목록이 있으면 다시 불러오기가 실패해도 그대로 보여 준다
  if (isError && !data) {
    return (
      <Message>
        <p>풀이 내역을 불러오지 못했어요.</p>
        <Button variant="outline" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </Message>
    )
  }

  // 풀이가 하나도 없을 때. 검색 결과가 없는 것과 따로 안내한다
  if (data.totalElements === 0 && !keyword && !field && !isPlaceholderData) {
    return (
      <Message>
        <p className="text-base font-extrabold text-ink">{empty.title}</p>
        <p className="break-keep whitespace-pre-line">{empty.description}</p>
        <Button variant="outline" onClick={() => navigate(empty.to)}>
          {empty.linkText}
        </Button>
      </Message>
    )
  }

  // 검색어나 분야가 바뀌면 첫 페이지부터 본다
  const handleSearch = (value) => {
    setKeyword(value)
    setPage(0)
  }
  const handleFieldChange = (value) => {
    setField(value)
    setPage(0)
  }

  return (
    // 넓은 화면에서는 목록만큼 늘어나다가, 남은 화면 높이(화면 - 헤더·제목·여백 12.5rem)를 넘으면 목록만 스크롤한다
    <section
      aria-label={title}
      className="flex flex-col lg:max-h-[max(24rem,calc(100dvh-12.5rem))] rounded-[26px] bg-surface p-3 shadow-[0_30px_70px_rgba(30,47,102,0.1)] ring-1 ring-ink/5"
    >
      <div className="flex min-h-0 flex-col rounded-[20px] bg-canvas p-5">
        {/* 목록 제목과 전체 개수 */}
        <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-[-0.02em]">
          {title}
          <span className="tabular-nums">{data.totalElements}개</span>
        </h2>

        {/* 검색칸과 분야 칩 */}
        <div className="mt-3.5">
          <SolutionToolbar keyword={keyword} onSearch={handleSearch} field={field} onFieldChange={handleFieldChange} />
        </div>

        {/* 풀이 목록. 검색 결과가 없으면 안내. 조건이나 페이지가 바뀌면 스크롤이 맨 위로 간다 */}
        <div
          key={`${keyword}-${field}-${page}`}
          className="mt-3.5 flex min-h-0 flex-col lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl"
        >
          {data.items.length === 0 ? (
            <Message>조건에 맞는 풀이가 없어요.</Message>
          ) : (
            <ul className="shrink-0 divide-y divide-line overflow-hidden rounded-2xl bg-surface">
              {data.items.map(renderRow)}
            </ul>
          )}
        </div>

        {/* 페이지 번호. 이전 목록을 보여 주는 동안에는 눌러도 무시한다 */}
        <Pagination page={page} totalPages={data.totalPages} onChange={(next) => !isPlaceholderData && setPage(next)} />
      </div>
    </section>
  )
}
