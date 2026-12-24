import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { PATH, corpProblemStatusPath } from '../../../constants/paths.js'
import { useMyProblems } from '../../../hooks/useProblems.js'
import ProblemFilterBar from './components/ProblemFilterBar.jsx'
import ProblemTable from './components/ProblemTable.jsx'
import { STATUS_COLUMNS } from './utils/statusColumns.js'

// 한 쪽에 보여 줄 문제 수
const PAGE_SIZE = 10

// 기업 문제 관리의 상태별 전체 목록 화면. (draft·open·closed) 중 상태를 고른다
export default function ProblemStatusPage() {
  // 주소의 상태 이름(draft·open·closed)
  const { status } = useParams()

  // 그 이름에 맞는 상태 설정. 없으면 잘못된 주소다
  const column = STATUS_COLUMNS.find((item) => item.param === status)

  // 잘못된 주소는 문제 관리 화면으로 돌려보낸다
  if (!column) return <Navigate to={PATH.CORP_PROBLEM} replace />

  // 상태를 바꾸면 페이지 번호가 처음으로 돌아가도록 주소의 상태를 key로 쓴다
  return <StatusList key={status} column={column} />
}

// 고른 상태의 머리 카드와 상태 전환 탭, 문제 줄 목록
function StatusList({ column }) {
  const { status, image, pageTitle, pageDesc, empty, emptyDesc } = column

  // 임시 저장 목록인지. 칸 구성과 분야 칩 표시가 달라진다
  const isDraft = status === 'DRAFT'

  // 지금 보는 페에지(서버처럼 0부터), 적용된 검색어와 분야. 조건이 바뀌면 첫 페이지로 돌아간다
  const [page, setPage] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [field, setField] = useState('')

  /// 서버에서 목록을 가져온다. 빈 검색어와 분야는 undefined로 바꿔 요청에 싣지 않는다
  const { data, isPending, isError, refetch } = useMyProblems({
    status,
    keyword: keyword || undefined,
    field: field || undefined,
    page,
    size: PAGE_SIZE,
  })

  /// 검색어를 적용하고 1페이지로 돌아간다
  const searchKeyword = (value) => {
    setKeyword(value)
    setPage(0)
  }

  // 분야를 바꾸고 1페이지로 돌아간다
  const changeField = (value) => {
    setField(value)
    setPage(0)
  }

  // 문제를 삭제한 뒤. 이 쪽의 마지막 문제였다면 빈 쪽이 되지 않게 앞 쪽으로 돌아간다
  const handleDeleted = () => {
    if (data?.items.length === 1 && page > 0) setPage(page - 1)
  }

  // 검색어나 분야를 걸었는데 결과가 없을 때는 다른 안내를 보여 준다
  const filtered = Boolean(keyword || field)

  return (
    // 넓은 화면(lg)에서는 헤더 아래 남은 높이(화면 높이 - 헤더 4.5rem - 위아래 여백 3.5rem)를 꽉 채운다
    // 위쪽(뒤로 가기·머리 카드·검색)은 고정하고, 아래 목록과 페이지 번호만 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-96">
      <Link
        to={PATH.CORP_PROBLEM}
        className="mt-3 inline-flex items-center gap-1 text-base font-bold text-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden="true" size={20} />
        문제 관리
      </Link>

      {/* 머리 카드: 일러스트, 제목과 설명, 오른쪽에 다른 상태로 바꾸는 탭 */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gray-line bg-surface px-5 py-4.5 sm:px-6">
        <div className="flex items-center gap-4">
          <span className="flex size-13 flex-none items-center justify-center rounded-2xl bg-corp-canvas">
            <img src={image} alt="" aria-hidden="true" className="size-10" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em]">
              {pageTitle}
              {data && <span className="ml-2 text-corp-text-4">{data.totalElements}</span>}
            </h1>
            <p className="mt-1 text-sm text-muted break-keep">{pageDesc}</p>
          </div>
        </div>

        <nav aria-label="상태 바꾸기" className="flex gap-1 rounded-xl bg-surface p-1">
          {STATUS_COLUMNS.map((item) => {
            const selected = item.status === status
            return (
              <Link
                key={item.param}
                to={corpProblemStatusPath(item.param)}
                aria-current={selected ? 'page' : undefined}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3.5 text-[13.5px] font-extrabold whitespace-nowrap ${
                  selected ? item.tabClass : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <i aria-hidden="true" className={`size-2 rounded-full ${item.dotClass}`} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* 검색창과 분야 칩. 임시 저장은 분야가 없어서 칩을 숨긴다 */}
      <ProblemFilterBar
        keyword={keyword}
        field={field}
        showField={!isDraft}
        onSearch={searchKeyword}
        onField={changeField}
      />

      {/* 스크롤 영역: 목록. 위 간격은 스크롤 영역 밖에 두어 검색창과 붙지 않게 한다. 좁은 화면에서는 페이지 전체가 스크롤된다 */}
      <div className="mt-4 min-h-0 flex-1 lg:overflow-y-auto lg:rounded-3xl">
        {/* 로딩, 에러, 빈 목록, 표 중 하나만 보인다 */}
        <section className="overflow-hidden rounded-3xl border border-gray-line bg-surface">
          {isPending && <Message>문제 목록을 불러오는 중이에요.</Message>}

          {isError && (
            <Message>
              <p className="break-keep">문제 목록을 불러오지 못했어요.</p>
              <Button onClick={() => refetch()}>다시 불러오기</Button>
            </Message>
          )}

          {data &&
            (data.items.length === 0 ? (
              <Message>
                <p className="text-base font-extrabold break-keep text-ink">
                  {filtered ? '조건에 맞는 문제가 없어요' : empty}
                </p>
                <p className="font-normal break-keep text-corp-text-4">
                  {filtered ? '검색어나 분야를 바꿔 보세요.' : emptyDesc}
                </p>
              </Message>
            ) : (
              <ProblemTable items={data.items} isDraft={isDraft} onDeleted={handleDeleted} />
            ))}
        </section>
      </div>

      {/* 페이지 번호 자리. 번호가 있든 없든 같은 높이(42px)를 차지해서 표 끝 위치가 같다.
          넓은 화면에서는 번호의 한가운데가 아래 여백이 시작하는 선에 오고, 아래 절반(18px)이 여백으로 나간다 */}
      {data && (
        <div className="lg:h-10.5 lg:shrink-0">
          <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}
    </div>
  )
}
