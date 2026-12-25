import { ArrowLeft, MailCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import OfferStatusBadge from '../../../../../components/ui/OfferStatusBadge.jsx'
import { EMPLOYMENT_TYPE_LABEL } from '../../../../../constants/headhunt.js'
import { PATH } from '../../../../../constants/paths.js'
import { useReceivedOffer } from '../../../../../hooks/useHeadhunt.js'
import { toFullDayText } from '../../../../../utils/date.js'
import HeadhuntPanel from './HeadhuntPanel.jsx'
import OfferAnswerDialog from './OfferAnswerDialog.jsx'

// 받은 제안 상세. 답변 대기 중이면 수락·거절을 하고, 답한 뒤에는 결과를 보여 준다
export default function OfferDetail({ offerId }) {
  // 제안 불러오기
  const { data: offer, isPending, error, refetch } = useReceivedOffer(offerId)

  // 열려 있는 확인 창. 'ACCEPTED'(수락), 'REJECTED'(거절), 닫혀 있으면 null
  const [answer, setAnswer] = useState(null)

  // 이메일 전달 내역에서 들어왔으면 '목록으로'가 그곳으로 돌아간다
  const isFromContact = useLocation().state?.from === `${PATH.MYPAGE}?tab=contact`

  // 없는 제안인지. 다시 불러와도 같은 결과라서 따로 가른다
  const notFound = error?.response?.status === 404

  return (
    <HeadhuntPanel label="받은 제안 상세">
      {/* 맨 위: 목록으로 돌아가기 */}
      <Link
        to={isFromContact ? `${PATH.MYPAGE}?tab=contact` : `${PATH.MYPAGE}?tab=offers`}
        className="mb-3 flex w-fit flex-none items-center gap-1.5 px-0.5 text-[13px] font-bold text-muted outline-ink hover:text-ink focus-visible:outline-2"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        {isFromContact ? '이메일 전달 내역' : '받은 제안 목록'}
      </Link>

      {isPending && <Message>제안을 불러오는 중이에요.</Message>}

      {/* 불러오지 못했을 때. 404면 다시 불러오기 버튼을 두지 않는다 */}
      {(notFound || (error && !offer)) && (
        <Message>
          <p>{notFound ? '제안을 찾을 수 없어요.' : '제안을 불러오지 못했어요.'}</p>
          {!notFound && (
            <Button variant="outline" onClick={() => refetch()}>
              다시 불러오기
            </Button>
          )}
        </Message>
      )}

      {offer && !notFound && (
        <>
          {/* 제안 내용. 길면 이 안만 스크롤하고, 더 있는 것을 알도록 스크롤 막대를 늘 보여 준다 */}
          <article className="min-h-0 rounded-2xl bg-surface px-5 py-5.5 scrollbar-card sm:px-7 lg:overflow-y-auto lg:overscroll-contain lg:pr-3.5 lg:[scrollbar-gutter:stable]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-muted">{offer.companyName}</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.035em] break-keep">{offer.positionName}</h2>
              </div>
              <OfferStatusBadge status={offer.status} />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-canvas px-5 py-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,2fr)_minmax(0,3fr)_minmax(0,3fr)]">
              <Info label="분야">{offer.fieldName}</Info>
              <Info label="고용 형태">{EMPLOYMENT_TYPE_LABEL[offer.employmentType]}</Info>
              <Info label="근무지">{offer.location}</Info>
              <Info label="받은 날">{toFullDayText(new Date(offer.createdAt))}</Info>
              <Info label="답변 마감">{toFullDayText(new Date(offer.expiresAt))}</Info>
            </dl>

            <h3 className="mt-6 text-sm font-extrabold text-muted">기업이 보낸 메시지</h3>
            <p className="mt-2.5 max-w-180 text-[15.5px] leading-7 wrap-anywhere whitespace-pre-line break-keep text-label">
              {offer.message}
            </p>
          </article>

          <OfferResult offer={offer} onAnswer={setAnswer} />
        </>
      )}

      {/* 수락·거절 확인 창 */}
      {offer && answer && <OfferAnswerDialog offer={offer} answer={answer} onClose={() => setAnswer(null)} />}
    </HeadhuntPanel>
  )
}

// 제안 정보 한 칸
function Info({ label, children }) {
  return (
    <div>
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="mt-1 text-[15px] font-bold break-keep tabular-nums">{children}</dd>
    </div>
  )
}

// 제안 아래의 칸. 답변 대기면 버튼을, 답이 끝났으면 결과를 보여 준다
function OfferResult({ offer, onAnswer }) {
  const { status, companyName, expiresAt, email } = offer
  const expiresText = toFullDayText(new Date(expiresAt))

  if (status === 'PENDING') {
    return (
      <div className="mt-3.5 flex flex-none flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface px-5 py-4.5 sm:px-7">
        <p className="text-[14.5px] leading-6 break-keep text-label">
          <b>{expiresText}까지</b> 답할 수 있고, 지나면 제안이 만료돼요.
          <br />
          수락하면 <b>{companyName}</b>에만 내 이메일이 전달돼요.
        </p>
        <div className="flex gap-2.5 max-sm:w-full">
          <Button variant="outline" size="lg" onClick={() => onAnswer('REJECTED')} className="max-sm:flex-1">
            거절하기
          </Button>
          <Button size="lg" onClick={() => onAnswer('ACCEPTED')} className="px-8 max-sm:flex-1">
            수락하기
          </Button>
        </div>
      </div>
    )
  }

  if (status === 'ACCEPTED') {
    return (
      <div
        role="status"
        className="mt-3.5 flex flex-none items-center gap-3.5 rounded-2xl bg-success-bg px-5 py-4.5 text-success-ink sm:px-7"
      >
        <MailCheck aria-hidden="true" size={24} className="flex-none" />
        <p className="text-[14.5px] leading-6 wrap-anywhere break-keep">
          <b className="block text-base">{companyName}에 이메일을 전달했어요</b>
          {email} 주소로 연락이 올 거예요.
        </p>
      </div>
    )
  }

  // 거절, 취소, 만료. 이 제안으로는 이메일이 전달되지 않았다는 것을 알려 준다
  const [title, description] = {
    REJECTED: ['제안을 거절했어요', '이 제안으로는 이메일이 전달되지 않았고, 기업에는 거절했다는 것만 보여요.'],
    CANCELED: ['기업이 제안을 취소했어요', '이 제안으로는 이메일이 전달되지 않았어요.'],
    EXPIRED: ['답변 기한이 지났어요', `${expiresText}에 끝났고, 이 제안으로는 이메일이 전달되지 않았어요.`],
  }[status]

  return (
    <div role="status" className="mt-3.5 flex-none rounded-2xl bg-surface px-5 py-4.5 sm:px-7">
      <p className="text-base font-extrabold">{title}</p>
      <p className="mt-1 text-[14.5px] leading-6 break-keep text-muted">{description}</p>
    </div>
  )
}
