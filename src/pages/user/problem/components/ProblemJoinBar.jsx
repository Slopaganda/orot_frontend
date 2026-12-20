import Button from '../../../../components/ui/Button.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { toShortDateText } from '../../../../utils/date.js'
import { getJoinNotes } from '../utils/joinNotes.js'
import DetailBookmarkButton from './DetailBookmarkButton.jsx'
import JoinStatus from './JoinStatus.jsx'

// 태블릿·모바일에서 본문 아래에 놓이는 참여 바. 화면을 가리지 않게 따라다니지 않는다
export default function ProblemJoinBar({ problem, countdown, onJoin, joining }) {
  const { problemId, status, publishedAt, deadlineAt, timeLimitMinutes, bookmarked } = problem

  // 마감까지 남은 시간 (D-day와 시계 문구)
  const { dday, clock } = countdown

  // 서버가 마감으로 표시했거나 마감 시각이 지났으면 마감이다
  const closed = status === 'CLOSED' || countdown.closed

  // 제한 시간이 있으면 비공개 문제다
  const isPrivate = timeLimitMinutes != null

  return (
    <div className="mt-6 lg:hidden">
      <div className="overflow-hidden rounded-[18px] bg-surface shadow-lg ring-1 ring-ink/5 md:rounded-[20px]">
        {/* 위 줄: 접수 상태와 남은 시간, 참여하기 버튼. 크기는 모바일이 작고 태블릿(md)부터 커진다 */}
        <div
          className={`flex items-center justify-between gap-4 border-b py-3 pr-3 pl-4 md:py-3.5 md:pr-3.5 md:pl-5 ${closed ? 'border-line bg-canvas' : 'border-point-line/50 bg-point-light'}`}
        >
          <div className="flex flex-col items-start gap-2">
            <JoinStatus closed={closed}>{closed ? '마감됨' : '접수 진행 중'}</JoinStatus>
            <p className="flex items-baseline gap-1.5">
              <b className={`text-xl leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap md:text-3xl ${closed ? 'text-muted' : 'text-point'}`}>{closed ? '마감' : dday}</b>
              {!closed && clock && <span className="text-[13.5px] leading-none font-extrabold tabular-nums md:text-lg">{clock}</span>}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* 관심 문제 저장: 좁아서 글 없이 아이콘만 */}
            <DetailBookmarkButton problemId={problemId} bookmarked={bookmarked} iconOnly className="size-12.5 rounded-[12px] px-0 md:size-13.5" />

            {/* 참여하기: 마감됐거나 요청하는 중이면 누를 수 없다 */}
            <Button onClick={onJoin} disabled={closed || joining} className="min-h-12.5 w-37.5 rounded-[12px] text-[15px] font-extrabold md:min-h-13.5 md:w-55">
              {closed ? '마감됨' : '참여하기'}
            </Button>
          </div>
        </div>

        {/* 아래: 시작일·마감일·제한 시간 한 줄과 안내 */}
        <div className="flex flex-col gap-3 px-3 pt-3 pb-3.5 md:px-5 md:pb-4">
          <dl className="grid grid-cols-3 divide-x divide-line border-b border-line pb-3 text-center text-[11px] md:text-base">
            <div className="flex flex-col items-center gap-0.5 md:gap-1">
              <dt className="text-[11px] font-semibold text-muted md:text-[13px]">시작일</dt>
              <dd className="font-extrabold whitespace-nowrap tabular-nums">{toShortDateText(new Date(publishedAt))}</dd>
            </div>
            <div className="flex flex-col items-center gap-0.5 md:gap-1">
              <dt className="text-[11px] font-semibold text-muted md:text-[13px]">마감일</dt>
              <dd className="font-extrabold whitespace-nowrap tabular-nums">{toShortDateText(new Date(deadlineAt))}</dd>
            </div>
            <div className="flex flex-col items-center gap-0.5 md:gap-1">
              <dt className="text-[11px] font-semibold text-muted md:text-[13px]">제한 시간</dt>
              <dd className={`font-extrabold whitespace-nowrap ${isPrivate ? 'text-point' : ''}`}>
                {isPrivate ? `참여 후 ${timeLimitMinutes}분` : '없음'}
              </dd>
            </div>
          </dl>

          <NoticeBox>
            {getJoinNotes(timeLimitMinutes, closed).map((text) => (
              <p key={text}>{text}</p>
            ))}
          </NoticeBox>
        </div>
      </div>
    </div>
  )
}
