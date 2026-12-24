import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import OfferStatusBadge from '../../../../components/ui/OfferStatusBadge.jsx'
import { EMPLOYMENT_TYPE_LABEL } from '../../../../constants/headhunt.js'
import { toDayText } from '../../../../utils/date.js'
import OfferCancelDialog from './OfferCancelDialog.jsx'

// 보낸 제안의 상태별 설명. 답변 대기는 기한, 만료는 끝난 날을 알려 준다
function getOfferNote({ status, expiresAt }) {
  const expiresText = toDayText(new Date(expiresAt))
  return {
    PENDING: `${expiresText}까지 답변`,
    ACCEPTED: '구직자가 수락함',
    REJECTED: '구직자가 거절함',
    CANCELED: '우리가 취소함',
    EXPIRED: `${expiresText}에 끝남`,
  }[status]
}

// 이 인재에게 우리가 보낸 제안들. 답변 대기 중이면 여기서 취소할 수 있다
export default function TalentOffers({ nickname, offers }) {
  // 취소 창을 띄운 제안. 닫혀 있으면 null
  const [canceling, setCanceling] = useState(null)

  return (
    <section
      aria-labelledby="talent-offers"
      className="mt-4 flex-none gap-7 rounded-[20px] border border-gray-line bg-surface px-5 py-1.5 lg:flex"
    >
      <h2 id="talent-offers" className="flex-none text-[15px] leading-11 font-extrabold short:leading-9">
        우리가 보낸 제안 <span className="text-muted tabular-nums">{offers.length}</span>
      </h2>

      {/* 제안이 많으면 이 칸 안에서 스크롤해서 아래 풀이를 밀어내지 않는다 */}
      <ul className="min-w-0 flex-1 scrollbar-card max-lg:divide-y max-lg:divide-corp-divider lg:max-h-33 lg:overflow-y-auto short:max-h-18">
        {offers.map((offer) => (
          <li
            key={offer.offerId}
            className="flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1.5 text-sm tabular-nums max-lg:py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_6rem_9rem_6rem] short:min-h-9"
          >
            <span className="min-w-0 break-keep text-label max-lg:w-full">
              <b className="font-bold text-ink">{offer.positionName}</b>
              {offer.employmentType && ` · ${EMPLOYMENT_TYPE_LABEL[offer.employmentType]}`}
              {` · ${toDayText(new Date(offer.createdAt))} 보냄`}
            </span>
            <span>
              <OfferStatusBadge status={offer.status} />
            </span>
            <span className="text-label">{getOfferNote(offer)}</span>
            {offer.status === 'PENDING' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCanceling(offer)}
                className="whitespace-nowrap max-lg:ml-auto lg:justify-self-end"
              >
                제안 취소
              </Button>
            )}
          </li>
        ))}
      </ul>

      {canceling && <OfferCancelDialog offer={canceling} nickname={nickname} onClose={() => setCanceling(null)} />}
    </section>
  )
}
