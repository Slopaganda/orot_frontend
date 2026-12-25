import { ArrowRight, Building2, Inbox, Info } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import OfferStatusBadge from '../../../../../components/ui/OfferStatusBadge.jsx'
import Pagination from '../../../../../components/ui/Pagination.jsx'
import { OFFER_STATUS_OPTIONS } from '../../../../../constants/headhunt.js'
import { PATH, receivedOfferPath } from '../../../../../constants/paths.js'
import { useReceivedOffers } from '../../../../../hooks/useHeadhunt.js'
import { toFullDateText, toFullDayText } from '../../../../../utils/date.js'
import FilterChips from './FilterChips.jsx'
import HeadhuntPanel from './HeadhuntPanel.jsx'
import OfferDetail from './OfferDetail.jsx'

// 화면의 한 쪽에 보여 줄 줄 수
const PAGE_SIZE = 10

// 마이페이지 '받은 제안' 탭. 주소에 offer가 있으면 그 제안을 열고, 없으면 목록을 보여 준다
export default function OffersTab() {
  const [searchParams] = useSearchParams()
  const offerId = searchParams.get('offer')

  return offerId ? <OfferDetail key={offerId} offerId={offerId} /> : <OfferList />
}

// 받은 제안 목록
function OfferList() {
  // 고른 상태. 빈 글자면 전체
  const [status, setStatus] = useState('')

  // 지금 페이지(0부터)
  const [page, setPage] = useState(0)

  // 받은 제안 불러오기
  const { data, isPending, isPlaceholderData, refetch } = useReceivedOffers({
    status: status || undefined,
    page,
    size: PAGE_SIZE,
  })

  if (isPending) return <Message>받은 제안을 불러오는 중이에요.</Message>

  // 받아 둔 목록이 있으면 다시 불러오기가 실패해도 그대로 보여 준다
  if (!data) {
    return (
      <Message>
        <p>받은 제안을 불러오지 못했어요.</p>
        <Button variant="outline" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </Message>
    )
  }

  // 제안을 한 번도 받지 않았을 때. 조건에 맞는 제안이 없는 것과 따로 안내한다
  if (data.counts.all === 0) {
    return (
      <Message>
        <p className="text-base font-extrabold text-ink">아직 받은 제안이 없어요</p>
        <p className="break-keep">제안 받기를 켜 두면 기업이 풀이를 보고 제안을 보낼 수 있어요.</p>
        <Button as={Link} to={`${PATH.MYPAGE}?tab=headhunt`} variant="outline">
          제안 받기 설정 보기
        </Button>
      </Message>
    )
  }

  // 상태를 바꾸면 첫 페이지부터 본다
  const handleStatusChange = (value) => {
    setStatus(value)
    setPage(0)
  }

  return (
    <HeadhuntPanel label="받은 제안">
      {/* 전체 개수(왼쪽)와 상태 칩(오른쪽). 위를 맞춰서 제목이 풀이 내역 목록과 같은 자리에서 시작한다 */}
      <div className="mb-3.5 flex flex-none flex-wrap items-start justify-between gap-3">
        <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-[-0.02em]">
          받은 제안 <span className="tabular-nums">{data.counts.all}개</span>
        </h2>
        <FilterChips label="제안 상태" options={OFFER_STATUS_OPTIONS} value={status} onChange={handleStatusChange} />
      </div>

      {data.items.length === 0 ? (
        <Message>이 상태의 제안이 없어요.</Message>
      ) : (
        // 상태나 페이지가 바뀌면 스크롤이 맨 위로 간다. 더 있는 것을 알도록 스크롤 막대를 늘 보여 준다
        <div
          key={`${status}-${page}`}
          className="min-h-0 rounded-2xl bg-surface scrollbar-card lg:overflow-y-auto lg:overscroll-contain"
        >
          <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-surface">
            {data.items.map((offer) => (
              <OfferRow key={offer.offerId} offer={offer} />
            ))}
          </ul>
        </div>
      )}

      {/* 페이지 번호. 이전 목록을 보여 주는 동안에는 눌러도 무시한다 */}
      <Pagination page={page} totalPages={data.totalPages} onChange={(next) => !isPlaceholderData && setPage(next)} />

      <p className="mt-3.5 flex flex-none items-center gap-2 px-1 text-[13.5px] leading-6 break-keep text-muted">
        <Info aria-hidden="true" size={16} className="flex-none" />
        받은 날부터 7일 안에 답할 수 있고, 수락하면 그 기업에 내 이메일이 전달돼요.
      </p>
    </HeadhuntPanel>
  )
}

// 상태별 짧은 설명. 답변 대기는 기한, 만료는 끝난 날을 알려 준다
function getStatusNote({ status, expiresAt }) {
  const expiresText = toFullDayText(new Date(expiresAt))
  return {
    PENDING: `${expiresText}까지`,
    ACCEPTED: '이메일 전달 완료',
    REJECTED: '이메일 전달 안 함',
    CANCELED: '기업이 제안 취소함',
    EXPIRED: `${expiresText} 만료`,
  }[status]
}

// 받은 제안 한 줄. 줄 전체가 링크다
function OfferRow({ offer }) {
  return (
    <li>
      <Link
        to={receivedOfferPath(offer.offerId)}
        className="group grid gap-3 px-5 py-4 hover:bg-canvas lg:grid-cols-[minmax(0,25fr)_minmax(0,18fr)_minmax(0,12fr)_minmax(0,10fr)_minmax(0,20fr)_minmax(0,15fr)] lg:items-center lg:gap-6"
      >
        {/* 포지션, 받은 날 */}
        <span className="min-w-0">
          <b className="block text-[15.5px] font-extrabold break-keep">{offer.positionName}</b>
          <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted tabular-nums">
            <Inbox aria-hidden="true" size={13} />
            {toFullDateText(new Date(offer.createdAt))} 받음
          </span>
        </span>
        {/* 기업 */}
        <span className="flex min-w-0 items-center gap-1.5 text-[14px] font-bold">
          <Building2 aria-hidden="true" size={14} className="flex-none text-muted" />
          <span className="truncate">{offer.companyName}</span>
        </span>
        <span>
          <FieldChip name={offer.fieldName} />
        </span>
        <span>
          <OfferStatusBadge status={offer.status} />
        </span>
        {/* 풀이 내역 목록의 일정 글씨와 같은 모양 */}
        <span className="text-[14px] font-extrabold break-keep tabular-nums">{getStatusNote(offer)}</span>

        {/* 이동 버튼 모양. 줄이 링크라서 보이기만 한다 */}
        <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-[13px] font-extrabold whitespace-nowrap group-hover:text-blue-ink lg:justify-self-end">
          제안 보기
          <ArrowRight aria-hidden="true" size={15} />
        </span>
      </Link>
    </li>
  )
}
