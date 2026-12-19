import { CopyPlus } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { useMyProblems } from '../../../hooks/useProblemManage.js'
import ProblemBanner from './components/ProblemBanner.jsx'
import ProblemTable from './components/ProblemTable.jsx'
import StatusMenu from './components/StatusMenu.jsx'
import { STATUS_MENUS } from './utils/statusMenus.js'

// 한 쪽에 보여 줄 문제 수
const PAGE_SIZE = 9

// 기업 문제 관리 화면. 위에 배너, 아래에 상태 메뉴와 출제한 문제 목록이 있다
export default function ProblemListPage() {
  // 고른 상태. OPEN·CLOSED·DRAFT 중 하나, 없으면 전체
  const [status, setStatus] = useState(undefined)

  // 지금 보는 쪽. 서버처럼 0부터 센다
  const [page, setPage] = useState(0)

  // 서버에서 목록을 불러온다. 상태나 쪽이 바뀌면 자동으로 다시 불러온다
  const { data, isPending, isError, refetch } = useMyProblems({ status, page, size: PAGE_SIZE })

  // 상태를 바꾸면 첫 쪽부터 다시 본다
  function handleStatusChange(next) {
    setStatus(next)
    setPage(0)
  }

  // 고른 상태의 메뉴. 제목과 빈 목록 안내에 쓴다
  const menu = STATUS_MENUS.find((item) => item.value === status)
  const title = menu.label

  return (
    <>
      {/* 맨 위 배너. 새 문제 작성 화면으로 가는 버튼이 있다 */}
      <ProblemBanner />

      <div className="mt-6 grid items-start gap-5.5 sm:mt-7 sm:gap-7 lg:mt-9 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
        {/* 왼쪽: 보기 메뉴 */}
        <StatusMenu value={status} onChange={handleStatusChange} />

        {/* 오른쪽: 로딩, 에러, 빈 목록, 표 중 하나만 보인다 */}
        <section>
          {isPending && <Message>문제 목록을 불러오는 중이에요.</Message>}

          {isError && (
            <Message>
              <p className="break-keep">문제 목록을 불러오지 못했어요.</p>
              <Button onClick={() => refetch()}>다시 불러오기</Button>
            </Message>
          )}

          {data && (
            <>
              {/* 제목 옆 숫자는 이 상태의 전체 문제 수 */}
              <h1 className="mt-1 mb-3.5 flex items-baseline gap-2.5 text-xl font-extrabold tracking-[-0.03em] sm:text-2xl">
                {title}
                <span className="text-[17px] font-bold text-corp-text-4 sm:text-base">{data.totalElements}</span>
              </h1>

              {/* 비어 있으면 안내만, 있으면 표와 페이지 번호를 보여 준다 */}
              {data.items.length === 0 ? (
                <Message>
                  <span className="flex size-18 items-center justify-center rounded-full bg-corp-navy-soft text-corp-navy">
                    <CopyPlus aria-hidden="true" size={32} strokeWidth={1.75} />
                  </span>
                  <p className="text-xl font-extrabold tracking-[-0.02em] text-ink break-keep">{menu.empty}</p>
                  {/* 출제를 권하는 설명은 전체가 비었을 때만 보여 준다 */}
                  {status === undefined && (
                    <p className="text-sm font-normal text-corp-text-4 break-keep">
                      실무에서 있었던 일을 문제로 내면, 이곳에서 답안과 결과를 확인할 수 있어요.
                    </p>
                  )}
                </Message>
              ) : (
                <>
                  <ProblemTable items={data.items} />
                  <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
                </>
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
