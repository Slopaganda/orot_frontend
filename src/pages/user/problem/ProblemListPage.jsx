import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { useProblemList } from '../../../hooks/useProblems.js'
import useAuthStore from '../../../stores/authStore.js'
import ProblemCard from './components/ProblemCard.jsx'
import ProblemFilterDrawer from './components/ProblemFilterDrawer.jsx'
import ProblemFilterPanel from './components/ProblemFilterPanel.jsx'
import ProblemPagination from './components/ProblemPagination.jsx'
import ProblemSortTabs from './components/ProblemSortTabs.jsx'
import useProblemFilters from './hooks/useProblemFilters.js'

// 실무 문제 목록 화면. 필터·정렬·페이지는 주소 쿼리에 담아서, 새로고침해도 그대로 남는다
export default function ProblemListPage() {
  // 필터·정렬·페이지를 다루는 훅. 주소의 검색 조건을 읽고 바꾼다
  const { filters, sort, page, params, changeFilter, searchKeyword, changeSort, changePage, resetFilters } = useProblemFilters()

  // 좁은 화면에서 필터 서랍이 열려 있는지
  const [drawerOpen, setDrawerOpen] = useState(false)

  // 관심 문제는 구직자만 담을 수 있어서, 관심 문제만 보기 칸도 구직자에게만 보여 준다
  const isUser = useAuthStore((state) => state.role === 'USER')

  // 서버에서 목록을 불러온다. 값이 바뀌면 자동으로 다시 불러온다
  // - data: 받은 목록, isPending: 처음 로딩 중, isError: 실패,
  //   isPlaceholderData: 이전 목록을 보여 주는 중, refetch: 다시 불러오기
  const { data, isPending, isError, isPlaceholderData, refetch } = useProblemList(params)

  // 기본값과 다른 필터의 개수. 필터 패널이 서랍 안에 숨는 태블릿·모바일에서 사용한다
  const { keyword, field, includePublic, includePrivate, bookmarkedOnly } = filters
  const activeCount = [keyword, field, !includePublic, !includePrivate, bookmarkedOnly].filter(Boolean).length

  // 페이지를 바꾸면 맨 위로 올라간다
  const handlePageChange = (newPage) => {
    changePage(newPage)
    window.scrollTo({ top: 0 })
  }

  // 필터 내용. PC는 왼쪽 칸에, 좁은 화면은 서랍 안에 똑같이 넣는다
  const panel = (
    <ProblemFilterPanel filters={filters} canBookmark={isUser} onChange={changeFilter} onSearch={searchKeyword} onReset={resetFilters} />
  )

  return (
    <div className="lg:grid lg:grid-cols-[2fr_8fr] lg:gap-8">
      {/* PC: 왼쪽에 고정 */}
      <aside className="hidden flex-col rounded-[22px] bg-surface p-3.5 shadow-md ring-1 ring-ink/5 lg:flex">{panel}</aside>

      {/* flex-col: 안내 칸이 남는 높이를 채워서, PC에서 왼쪽 패널과 높이가 맞는다 */}
      <section className="flex flex-col">
        <div className="flex items-center justify-between">
          <h1 className="text-[22px] font-extrabold tracking-[-0.035em] md:text-[32px]">
            전체 문제 {data && <span className="text-point">{data.totalElements}</span>}
          </h1>
          {/* PC: 제목 오른쪽 */}
          <div className="hidden lg:block">
            <ProblemSortTabs value={sort} onChange={changeSort} />
          </div>
        </div>

        {/* 태블릿·모바일: 필터 서랍을 여는 버튼과 정렬 */}
        <div className="mt-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-haspopup="dialog"
            className="inline-flex min-h-10.5 cursor-pointer items-center gap-2 rounded-xl bg-surface px-3 text-[13.5px] font-bold shadow-sm ring-1 ring-ink/5"
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
            필터
            {activeCount > 0 && (
              <em className="rounded-full bg-point-light px-2 py-0.5 text-[12.5px] font-extrabold text-point not-italic ring-1 ring-point-line">
                {activeCount}
              </em>
            )}
          </button>
          <ProblemSortTabs value={sort} onChange={changeSort} />
        </div>

        {/* 목록 자리: 로딩, 에러, 빈 목록, 카드 목록 중 하나만 보인다 */}
        {isPending && <Message>문제를 불러오는 중이에요.</Message>}

        {isError && (
          <Message>
            문제 목록을 불러오지 못했어요.
            <Button variant="outline" onClick={() => refetch()}>다시 시도</Button>
          </Message>
        )}

        {data && data.items.length === 0 && (
          <Message>조건에 맞는 문제가 없어요.</Message>
        )}

        {data && data.items.length > 0 && (
          <>
            {/* 조건을 바꿔 새로 불러오는 동안에는 이전 목록을 흐리게 보여 준다 */}
            <div className={`mt-4 grid gap-4 md:grid-cols-2 md:gap-4.5 lg:grid-cols-3 ${isPlaceholderData ? 'opacity-60' : ''}`}>
              {data.items.map((problem) => (
                <ProblemCard key={problem.problemId} problem={problem} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* 왼쪽 필터와 오른쪽 목록 전체의 가운데에 놓으려고 두 칸에 걸친다 */}
      {data && data.items.length > 0 && (
        <div className="lg:col-span-2">
          <ProblemPagination page={page} totalPages={data.totalPages} onChange={handlePageChange} />
        </div>
      )}

      {drawerOpen && <ProblemFilterDrawer onClose={() => setDrawerOpen(false)}>{panel}</ProblemFilterDrawer>}
    </div>
  )
}
