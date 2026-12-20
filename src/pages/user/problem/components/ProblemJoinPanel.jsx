import Button from '../../../../components/ui/Button.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { toFullDateText } from '../../../../utils/date.js'
import { getJoinNotes } from '../utils/joinNotes.js'
import DetailBookmarkButton from './DetailBookmarkButton.jsx'
import JoinStatus from './JoinStatus.jsx'

// PC에서 본문 오른쪽에 붙어 따라다니는 참여 칸
export default function ProblemJoinPanel({ problem, countdown, onJoin, joining }) {
  const { problemId, status, publishedAt, deadlineAt, timeLimitMinutes, bookmarked } = problem

  // 마감까지 남은 시간 (D-day와 시계 문구)
  const { dday, clock } = countdown

  // 서버가 마감으로 표시했거나 마감 시각이 지났으면 마감이다
  const closed = status === 'CLOSED' || countdown.closed

  // 제한 시간이 있으면 비공개 문제다
  const isPrivate = timeLimitMinutes != null

  // 참여 전에 알려 줄 점. 공개·비공개 문제가 다르다
  const notes = getJoinNotes(timeLimitMinutes, closed)

  return (
    <aside className="sticky top-28 hidden self-start overflow-hidden rounded-[22px] bg-surface shadow-sm ring-1 ring-ink/5 lg:block">
      {/* 위: 마감까지 남은 시간. 하루 이상이면 D-day만, 하루 미만이면 D-DAY와 시계를 보여 준다. 마감됐으면 회색으로 "마감"만 보여 준다 */}
      <div className={`border-b px-5 pt-5 pb-4.5 ${closed ? 'border-line bg-canvas' : 'border-point-line/50 bg-point-light'}`}>
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-bold text-muted">{closed ? '접수 종료' : '마감까지'}</span>
          <JoinStatus closed={closed}>{closed ? '마감됨' : '접수 진행 중'}</JoinStatus>
        </div>
        <p className="mt-2 flex items-baseline gap-2.5">
          <b className={`text-4xl leading-none font-extrabold tracking-[-0.03em] ${closed ? 'text-muted' : 'text-point'}`}>{closed ? '마감' : dday}</b>
          {!closed && clock && <span className="text-[21px] leading-none font-extrabold tabular-nums">{clock}</span>}
        </p>
      </div>

      {/* 아래: 일정과 제한 시간, 참여하기 버튼, 안내 */}
      <div className="flex flex-col gap-4 px-5 pt-4.5 pb-5">
        <dl className="flex flex-col gap-3 text-[13.5px]">
          <div className="flex items-center justify-between">
            <dt className="font-medium text-muted">시작일</dt>
            <dd className="font-bold tabular-nums">{toFullDateText(new Date(publishedAt))}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="font-medium text-muted">마감일</dt>
            <dd className="font-bold tabular-nums">{toFullDateText(new Date(deadlineAt))}</dd>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-3">
            <dt className="font-medium text-muted">제한 시간</dt>
            <dd>
              <span
                className={`inline-flex rounded-lg px-2.5 py-1 text-[12.5px] font-extrabold ${isPrivate ? 'bg-point-light text-point' : 'bg-canvas text-label'}`}
              >
                {isPrivate ? `참여 후 ${timeLimitMinutes}분` : '없음'}
              </span>
            </dd>
          </div>
        </dl>

        {/* 참여하기: 마감됐거나 요청하는 중이면 누를 수 없다 */}
        <Button onClick={onJoin} disabled={closed || joining} className="min-h-12 w-full rounded-[12px] text-[15px] font-extrabold">
          {closed ? '마감된 문제예요' : '참여하기'}
        </Button>

        {/* 관심 문제 저장 버튼 */}
        <DetailBookmarkButton problemId={problemId} bookmarked={bookmarked} className="-mt-1.5 min-h-11 w-full rounded-[12px] text-[14px]" />

        <NoticeBox>
          {notes.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </NoticeBox>
      </div>
    </aside>
  )
}
