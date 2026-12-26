import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import Badge from '../../../components/ui/Badge.jsx'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import OfferStatusBadge from '../../../components/ui/OfferStatusBadge.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { EMPLOYMENT_TYPE_LABEL, OFFER_STATUS_OPTIONS } from '../../../constants/headhunt.js'
import { corpTalentPath } from '../../../constants/paths.js'
import { useSentOffers } from '../../../hooks/useTalents.js'
import { toFullDayText } from '../../../utils/date.js'
import { readSeenOffers, saveSeenOffers } from '../../../utils/offerSeen.js'
import FilterChips from './components/FilterChips.jsx'
import OfferCancelDialog from './components/OfferCancelDialog.jsx'
import TalentError from './components/TalentError.jsx'
import TalentHeader from './components/TalentHeader.jsx'

// 넓은 화면의 칸 너비
const COLUMNS =
  'lg:grid-cols-[minmax(0,15fr)_minmax(0,10fr)_minmax(0,10fr)_minmax(0,15fr)_minmax(0,15fr)_minmax(0,10fr)_minmax(0,15fr)_minmax(0,10fr)]'
const HEADS = ['닉네임', '포지션', '고용 형태', '보낸 날', '답변 기한', '상태', '이메일', '취소']

// 아직 불러오지 못했을 때의 빈 목록. 그릴 때마다 새로 만들지 않게 밖에 둔다
const NO_ITEMS = []

// 목록이 비었을 때의 문구
function getEmptyText(status, totalElements) {
  if (totalElements > 0) return '이 페이지에는 제안이 없어요.'
  return status ? '이 상태의 제안이 없어요.' : '아직 보낸 제안이 없어요. 인재 목록에서 풀이를 보고 제안을 보내 보세요.'
}

// 기업이 보낸 제안 목록. 상태와 페이지는 주소에 둔다
export default function SentOfferPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // 고른 상태. 빈 글자면 전체
  const status = OFFER_STATUS_OPTIONS.find(({ value }) => value === searchParams.get('status'))?.value ?? ''
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 0

  // 보낸 제안 불러오기
  const offers = useSentOffers({ status: status || undefined, page })
  const { data, isPending, isPlaceholderData } = offers

  // 이 화면을 열기 전에 답을 본 제안의 번호들. 여기에 없는 답에 '새 답'을 붙인다
  const [seenIds] = useState(readSeenOffers)

  // 화면에 보인 답은 본 것으로 적는다. 다른 쪽이나 다른 상태에 있는 답은 볼 때까지 새 답으로 남는다
  const items = data?.items ?? NO_ITEMS
  useEffect(() => {
    saveSeenOffers(items.filter(({ respondedAt }) => respondedAt).map(({ offerId }) => offerId))
  }, [items])

  // 취소 창을 띄운 제안. 닫혀 있으면 null
  const [canceling, setCanceling] = useState(null)

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 표가 길어지면 표 안에서만 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-110">
      <TalentHeader />

      {isPending && <Message>보낸 제안을 불러오는 중이에요.</Message>}

      {!isPending && !data && <TalentError query={offers} label="보낸 제안을" />}

      {/* 상태 칩. 인재 목록의 분야 칩처럼 오른쪽 끝에 두고, 줄 높이를 검색창이 있는 줄과 같게 해 표가 같은 자리에서 시작한다.
          보낸 제안이 하나도 없으면 두지 않는다 */}
      {data && (status || data.totalElements > 0) && (
        <div className="mt-4 flex min-h-11.5 flex-none items-center justify-end">
          <FilterChips
            label="제안 상태"
            options={OFFER_STATUS_OPTIONS}
            value={status}
            onChange={(value) => setSearchParams({ status: value })}
          />
        </div>
      )}

      {data && items.length === 0 && <Message>{getEmptyText(status, data.totalElements)}</Message>}

      {items.length > 0 && (
        // 상태나 페이지가 바뀌면 스크롤이 맨 위로 간다
        <section
          key={`${status}-${page}`}
          aria-label="보낸 제안"
          className={`mt-3 overflow-hidden rounded-3xl border border-gray-line bg-surface lg:flex lg:min-h-0 lg:flex-col ${isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {/* 줄이 많으면 이 칸이 스크롤한다. 표 머리도 안에 두어, 스크롤 막대가 생겨도 머리와 줄의 칸이 맞는다 */}
          <div className="scrollbar-card lg:min-h-0 lg:scroll-pt-10 lg:overflow-y-auto">
            {/* 표 머리. 스크롤해도 위에 남는다 */}
            <div
              aria-hidden="true"
              className={`sticky top-0 z-10 hidden gap-4 border-b border-line bg-canvas px-6 py-3 text-xs font-extrabold text-muted lg:grid ${COLUMNS}`}
            >
              {HEADS.map((head) => (
                <span key={head}>{head}</span>
              ))}
            </div>
            <ul className="relative">
              {items.map((offer) => (
                <SentOfferRow
                  key={offer.offerId}
                  offer={offer}
                  isNew={Boolean(offer.respondedAt) && !seenIds.includes(offer.offerId)}
                  onCancel={() => setCanceling(offer)}
                />
              ))}
            </ul>
          </div>
        </section>
      )}

      {data && (
        <>
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onChange={(next) => setSearchParams({ status, page: next })}
          />
          <p className="mt-3.5 px-1 text-sm leading-6 break-keep text-muted">
            보낸 날부터 7일 안에 답이 없으면 만료돼요. 답변 대기 중인 제안만 취소할 수 있어요. 이메일은 이 포지션 제안을
            위한 연락에만 사용해 주세요.
          </p>
        </>
      )}

      {canceling && (
        <OfferCancelDialog offer={canceling} nickname={canceling.nickname} onClose={() => setCanceling(null)} />
      )}
    </div>
  )
}

// 이메일 칸의 글. 수락하기 전이거나 답할 수 없으면 이메일 대신 이유를 적는다
function getEmailText({ status, email, isUserActive = true }) {
  if (email) return email
  if (status !== 'PENDING') return '이메일이 전달되지 않았어요'
  return isUserActive ? '이메일은 수락하면 보여요' : '지금은 활동하지 않는 회원이라 답할 수 없어요'
}

// 보낸 제안 한 줄. isNew는 아직 보지 않은 답인지다
function SentOfferRow({ offer, isNew, onCancel }) {
  // 지금 목록 주소(상태·페이지 포함). 상세에서 돌아올 때 그대로 쓴다
  const { pathname, search } = useLocation()
  const {
    userId,
    nickname,
    isUserActive = true,
    positionName,
    employmentType,
    status,
    email,
    createdAt,
    expiresAt,
  } = offer
  const isPending = status === 'PENDING'

  return (
    <li
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-corp-divider px-5 py-4 text-[14.5px] tabular-nums last:border-b-0 lg:grid lg:min-h-16 lg:px-6 lg:py-2.5 ${COLUMNS}`}
    >
      {/* 닉네임을 누르면 그 인재의 풀이로 간다. 좁은 화면에서는 닉네임 옆에 상태가 온다 */}
      <b className="min-w-0 text-base font-extrabold tracking-[-0.01em] wrap-anywhere max-lg:flex-1">
        {isUserActive ? (
          <Link
            to={corpTalentPath(userId)}
            state={{ from: `${pathname}${search}` }}
            className="underline decoration-gray-line underline-offset-4 hover:text-corp-navy-hover hover:decoration-current"
          >
            {nickname}
          </Link>
        ) : (
          nickname
        )}
      </b>
      <b className="min-w-0 font-bold break-keep max-lg:order-1 max-lg:w-full">{positionName}</b>
      <span className="font-bold max-lg:order-1 max-lg:w-full">{EMPLOYMENT_TYPE_LABEL[employmentType]}</span>
      <span className="font-bold max-lg:order-1">
        <span className="mr-1 text-[13px] font-semibold text-muted lg:sr-only">보낸 날</span>
        {toFullDayText(new Date(createdAt))}
      </span>
      <span className="font-bold max-lg:order-1">
        <span className="mr-1 text-[13px] font-semibold text-muted lg:sr-only">답변 기한</span>
        {toFullDayText(new Date(expiresAt))}
      </span>
      <span className="flex flex-wrap gap-1">
        <OfferStatusBadge status={status} />
        {isNew && <Badge tone="orange">새 답</Badge>}
      </span>
      <span className={`min-w-0 wrap-anywhere max-lg:order-1 max-lg:w-full ${email ? 'font-bold' : 'text-muted'}`}>
        {getEmailText(offer)}
      </span>
      {isPending ? (
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="whitespace-nowrap max-lg:order-1 max-lg:w-full lg:w-26 lg:justify-self-start"
        >
          제안 취소
        </Button>
      ) : (
        // 좁은 화면에는 칸 머리가 없어 무엇이 안 되는지 알기 어려우므로 넓은 화면에서만 적는다
        <span className="text-muted max-lg:hidden lg:w-26 lg:text-center">취소 불가</span>
      )}
    </li>
  )
}
