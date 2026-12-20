import { Users } from 'lucide-react'
import JoinStatus from '../../../../components/ui/JoinStatus.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { toFullDateText } from '../../../../utils/date.js'
import AnswerReviewCard from './AnswerReviewCard.jsx'

// 날짜 글자. 값이 없으면 '-'
const dateText = (value) => (value ? toFullDateText(new Date(value)) : '-')

// 문제 상세 오른쪽의 모집 현황 카드. 모집 중이면 남은 시간과 안내를, 마감이면 마감 표시를 보여 준다
export default function ProblemStatusPanel({ problem, countdown }) {
  const { status, publishedAt, deadlineAt, timeLimitMinutes, participantCount } = problem

  // 서버가 마감으로 표시해야 마감이다
  const closed = status === 'CLOSED'

  // 마감 시각이 지났는데 아직 모집 중이면 남은 시간을 0으로 보여 준다
  const { dday, clock } = countdown.closed ? { dday: 'D-DAY', clock: '00:00:00' } : countdown

  return (
    <aside className="flex flex-col gap-4 self-start max-lg:order-first">
      <section className="overflow-hidden rounded-[22px] bg-surface shadow-sm ring-1 ring-ink/5">
        {/* 위: 모집 상태와 마감까지 남은 시간. 문제 관리 목록처럼 모집 중은 파랑, 마감은 보라다 */}
        <div
          className={`border-b px-5 pt-5 pb-4.5 ${closed ? 'border-violet-line bg-violet-bg' : 'border-blue-line bg-blue-bg'}`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[12.5px] font-bold text-muted">모집 현황</h2>
            <JoinStatus closed={closed} tone={closed ? 'violet' : 'blue'}>
              {closed ? '모집 마감' : '모집 중'}
            </JoinStatus>
          </div>
          <p className="mt-2 flex items-baseline gap-2.5">
            <b
              className={`text-4xl leading-none font-extrabold tracking-[-0.03em] ${closed ? 'text-violet-ink' : 'text-blue-ink'}`}
            >
              {closed ? '모집 마감' : dday}
            </b>
            {!closed && clock && <span className="text-[21px] leading-none font-extrabold tabular-nums">{clock}</span>}
          </p>
        </div>

        {/* 아래: 게시일, 마감일, 제한 시간, 제출된 답안 수 */}
        <dl className="flex flex-col gap-3 px-5 pt-4.5 pb-5 text-[13.5px]">
          <div className="flex items-center justify-between">
            <dt className="font-medium text-muted">게시일</dt>
            <dd className="font-bold tabular-nums">{dateText(publishedAt)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="font-medium text-muted">마감일</dt>
            <dd className="font-bold tabular-nums">{dateText(deadlineAt)}</dd>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-3">
            <dt className="font-medium text-muted">제한 시간</dt>
            <dd>
              {/* 제한 시간이 있으면 비공개 문제다 */}
              <span
                className={`inline-flex rounded-lg px-2.5 py-1 text-[12.5px] font-extrabold ${timeLimitMinutes != null ? 'bg-point-light text-point' : 'bg-canvas text-label'}`}
              >
                {timeLimitMinutes != null ? `참여 후 ${timeLimitMinutes}분` : '없음'}
              </span>
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-3">
            <dt className="font-medium text-muted">제출된 답안</dt>
            <dd className="inline-flex items-center gap-1 font-bold tabular-nums">
              <Users aria-hidden="true" size={14} />
              {participantCount ?? '-'}
            </dd>
          </div>
        </dl>
      </section>

      {/* 모집 마감이면 답안 검토로 가는 카드 */}
      {closed && <AnswerReviewCard problemId={problem.problemId} />}

      {/* 모집 중에는 제출된 답안의 내용을 볼 수 없다는 안내 */}
      {!closed && (
        <NoticeBox>
          <p>모집 중에는 제출된 답안을 볼 수 없어요.</p>
          <p>마감 후 AI 1차 평가가 끝나면 검토할 수 있어요.</p>
        </NoticeBox>
      )}
    </aside>
  )
}
