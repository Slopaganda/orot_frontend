import { ArrowRight } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import FieldChip from '../../../components/ui/FieldChip.jsx'
import Message from '../../../components/ui/Message.jsx'
import PageHeading from '../../../components/ui/PageHeading.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { PATH, corpAnswerPath } from '../../../constants/paths.js'
import { useFavoriteSubmissions, useToggleFavorite } from '../../../hooks/useAnswerReviews.js'
import { toFullDateText } from '../../../utils/date.js'
import ContactTag from './components/ContactTag.jsx'
import FavoriteButton from './components/FavoriteButton.jsx'
import FavoriteError from './components/FavoriteError.jsx'

const PAGE_SIZE = 10
const COLUMNS =
  'lg:grid-cols-[minmax(0,12fr)_minmax(0,34fr)_minmax(0,20fr)_minmax(0,14fr)_minmax(7.5rem,10fr)_minmax(0,10fr)]'
const HEADS = ['답안', '문제', '분야', '담은 날', '이메일', '이동']

// 기업 관심 풀이. 여러 문제에서 담은 풀이를 최근에 담은 순서로 보여 준다. 페이지는 주소에 둔다
export default function FavoriteListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 0
  const changePage = (next) => setSearchParams({ page: next })

  const { data, isPending, isError, isPlaceholderData, refetch } = useFavoriteSubmissions({ page, size: PAGE_SIZE })
  const toggle = useToggleFavorite()

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 목록 카드가 길어지면 카드 안에서 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-120">
      <PageHeading title="관심 풀이" description="답안 검토에서 별을 눌러 담은 답안을 모아 볼 수 있어요" />
      <h1 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:hidden">관심 풀이</h1>

      <FavoriteError toggle={toggle} />

      {isPending && <Message>관심 풀이를 불러오는 중이에요.</Message>}

      {isError && (
        <Message>
          <p>관심 풀이를 불러오지 못했어요.</p>
          <Button onClick={() => refetch()}>다시 불러오기</Button>
        </Message>
      )}

      {/* 다시 불러오지 못하면 이미 뺀 답안이 남아 있을 수 있어 목록을 숨긴다 */}
      {data && !isError && (
        <>
          {data.items.length > 0 ? (
            <section
              aria-label="관심 풀이 목록"
              className={`mt-3 overflow-hidden rounded-3xl border border-gray-line bg-surface lg:mt-0 lg:flex lg:min-h-0 lg:flex-col ${isPlaceholderData ? 'opacity-50' : ''}`}
            >
              <div
                aria-hidden="true"
                className={`hidden flex-none gap-4 border-b border-line bg-canvas py-3 pr-6 pl-16 text-xs font-extrabold text-muted lg:grid ${COLUMNS}`}
              >
                {HEADS.map((head) => (
                  <span key={head}>{head}</span>
                ))}
              </div>
              <ul className="lg:min-h-0 lg:overflow-y-auto">
                {data.items.map((item) => (
                  <li
                    key={item.submissionId}
                    className="flex items-start border-b border-corp-divider pl-3 last:border-b-0 hover:bg-corp-canvas max-lg:pt-2 lg:items-center lg:pl-5"
                  >
                    <FavoriteButton
                      favorite
                      anonymousNo={item.anonymousNo}
                      disabled={toggle.isPending || isPlaceholderData}
                      onClick={() =>
                        toggle.mutate({ problemId: item.problemId, submissionId: item.submissionId, favorite: true })
                      }
                    />
                    <FavoriteRow item={item} />
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <EmptyMessage totalElements={data.totalElements} onFirstPage={() => changePage(0)} />
          )}

          {/* 답안 검토 목록과 같은 페이지 번호 자리 */}
          <div className="lg:h-10.5 lg:shrink-0">
            <Pagination page={page} totalPages={data.totalPages} onChange={changePage} />
          </div>
        </>
      )}
    </div>
  )
}

function EmptyMessage({ totalElements, onFirstPage }) {
  if (totalElements > 0) {
    return (
      <Message>
        <p>이 페이지에는 관심 풀이가 없어요</p>
        <Button variant="outline" onClick={onFirstPage}>
          첫 페이지로
        </Button>
      </Message>
    )
  }
  return (
    <Message>
      <p>아직 담은 풀이가 없어요</p>
      <Link to={PATH.CORP_ANSWER} className="font-bold text-ink underline underline-offset-4">
        답안 검토로 가기
      </Link>
    </Message>
  )
}

function FavoriteRow({ item }) {
  // 지금 목록 주소(페이지 포함). 상세에서 돌아올 때 그대로 쓴다
  const { pathname, search } = useLocation()

  return (
    <Link
      to={corpAnswerPath(item.problemId, item.submissionId)}
      state={{ from: `${pathname}${search}` }}
      className={`group flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2 py-2 pr-5 pl-2 text-[13.5px] text-muted max-lg:pb-4 lg:grid lg:py-3 lg:pr-6 ${COLUMNS}`}
    >
      <b className="text-[15px] font-extrabold text-ink tabular-nums">{item.anonymousNo}</b>
      <span className="line-clamp-2 text-base leading-snug font-extrabold tracking-[-0.02em] text-ink max-lg:w-full">
        {item.problemTitle}
      </span>
      <span className="flex flex-wrap gap-1.5">
        {item.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </span>
      <span className="tabular-nums max-lg:w-full">
        {toFullDateText(new Date(item.favoritedAt))}
        <span className="text-corp-text-4 lg:hidden"> 담음</span>
      </span>
      <span className="empty:hidden lg:empty:block">
        <ContactTag status={item.contactStatus} />
      </span>
      {/* 이동 버튼. 줄 전체가 링크라서 보이기만 한다 */}
      <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-gray-line bg-surface px-4 text-[13px] font-extrabold whitespace-nowrap group-hover:text-corp-navy-hover">
        답안 보기
        <ArrowRight aria-hidden="true" size={15} />
      </span>
    </Link>
  )
}
