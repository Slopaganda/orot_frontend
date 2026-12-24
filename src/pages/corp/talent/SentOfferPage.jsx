import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import OfferStatusBadge from '../../../components/ui/OfferStatusBadge.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { EMPLOYMENT_TYPE_LABEL } from '../../../constants/headhunt.js'
import { useSentOffers } from '../../../hooks/useTalents.js'
import { toDayText } from '../../../utils/date.js'
import OfferCancelDialog from './components/OfferCancelDialog.jsx'
import TalentError from './components/TalentError.jsx'
import TalentHeader from './components/TalentHeader.jsx'

// 넓은 화면의 칸 너비
const COLUMNS =
  'lg:grid-cols-[minmax(0,15fr)_minmax(0,22fr)_minmax(0,10fr)_minmax(0,10fr)_minmax(0,11fr)_minmax(0,24fr)_5.5rem]'
const HEADS = ['닉네임', '포지션', '보낸 날', '답변 기한', '상태', '이메일', '취소']

// 기업이 보낸 제안 목록. 페이지는 주소에 둔다
export default function SentOfferPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 0

  // 보낸 제안 불러오기
  const offers = useSentOffers(page)
  const { data, isPending, isPlaceholderData } = offers

  // 취소 창을 띄운 제안. 닫혀 있으면 null
  const [canceling, setCanceling] = useState(null)

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 표가 길어지면 표 안에서만 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-110">
      <TalentHeader />

      {isPending && <Message>보낸 제안을 불러오는 중이에요.</Message>}

      {!isPending && !data && <TalentError query={offers} label="보낸 제안을" />}

      {data?.items.length === 0 && (
        <Message>
          {data.totalElements === 0
            ? '아직 보낸 제안이 없어요. 인재 목록에서 풀이를 보고 제안을 보내 보세요.'
            : '이 페이지에는 제안이 없어요.'}
        </Message>
      )}

      {data?.items.length > 0 && (
        // 페이지가 바뀌면 스크롤이 맨 위로 간다
        <section
          key={page}
          aria-label="보낸 제안"
          className={`mt-5 overflow-hidden rounded-3xl border border-gray-line bg-surface lg:flex lg:min-h-0 lg:flex-col ${isPlaceholderData ? 'opacity-50' : ''}`}
        >
          {/* 표 머리. 오른쪽에 스크롤 막대 자리(14px)를 더 비워 아래 칸과 맞춘다 */}
          <div
            aria-hidden="true"
            className={`hidden flex-none gap-4 border-b border-line bg-canvas py-3 pr-9.5 pl-6 text-xs font-extrabold text-muted lg:grid ${COLUMNS}`}
          >
            {HEADS.map((head) => (
              <span key={head}>{head}</span>
            ))}
          </div>
          {/* 줄이 많으면 표 머리는 두고 줄만 스크롤한다. 막대 자리는 줄이 적어도 늘 둔다 */}
          <ul className="relative scrollbar-card lg:min-h-0 lg:overflow-y-scroll">
            {data.items.map((offer) => (
              <SentOfferRow key={offer.offerId} offer={offer} onCancel={() => setCanceling(offer)} />
            ))}
          </ul>
        </section>
      )}

      {data && (
        <>
          <Pagination page={page} totalPages={data.totalPages} onChange={(next) => setSearchParams({ page: next })} />
          <p className="mt-3.5 px-1 text-sm leading-6 break-keep text-muted">
            보낸 날부터 7일 안에 답이 없으면 만료돼요. 답변 대기 중인 제안만 취소할 수 있어요.
            <br />
            이메일은 이 포지션 제안을 위한 연락에만 사용해 주세요.
          </p>
        </>
      )}

      {canceling && (
        <OfferCancelDialog offer={canceling} nickname={canceling.nickname} onClose={() => setCanceling(null)} />
      )}
    </div>
  )
}

// 보낸 제안 한 줄
function SentOfferRow({ offer, onCancel }) {
  const { nickname, positionName, employmentType, status, email, createdAt, expiresAt } = offer
  const isPending = status === 'PENDING'

  return (
    <li
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-corp-divider px-5 py-4 text-sm tabular-nums last:border-b-0 lg:grid lg:min-h-16 lg:px-6 lg:py-2.5 ${COLUMNS}`}
    >
      {/* 좁은 화면에서는 닉네임 옆에 상태가 온다 */}
      <b className="min-w-0 truncate text-base font-extrabold max-lg:flex-1">{nickname}</b>
      <span className="min-w-0 break-keep max-lg:order-1 max-lg:w-full">
        <b className="block text-[15px] font-bold">{positionName}</b>
        <span className="mt-0.5 block text-[13px] text-muted">{EMPLOYMENT_TYPE_LABEL[employmentType]}</span>
      </span>
      <span className="text-label max-lg:order-1">
        <span className="mr-1 text-muted lg:sr-only">보낸 날</span>
        {toDayText(new Date(createdAt))}
      </span>
      <span className="text-label max-lg:order-1">
        <span className="mr-1 text-muted lg:sr-only">답변 기한</span>
        {toDayText(new Date(expiresAt))}
      </span>
      <span>
        <OfferStatusBadge status={status} />
      </span>
      <span className={`min-w-0 wrap-anywhere max-lg:order-1 max-lg:w-full ${email ? 'font-bold' : 'text-muted'}`}>
        {email ?? (isPending ? '이메일은 수락하면 보여요' : '이메일이 전달되지 않았어요')}
      </span>
      {isPending && (
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="whitespace-nowrap max-lg:order-1 max-lg:w-full lg:justify-self-end"
        >
          제안 취소
        </Button>
      )}
    </li>
  )
}
