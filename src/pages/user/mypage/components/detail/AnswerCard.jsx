import Markdown from '../../../submission/components/Markdown.jsx'
import AnswerStatusBadge from './AnswerStatusBadge.jsx'

// 풀이 상세의 내 답안 카드. 이 화면의 주인공이라 넓게 쓴다. 남는 자리를 채우고, 글이 길면 카드가 늘어나며 스크롤은 바깥 큰 카드가 맡는다
export default function AnswerCard({ content, status }) {
  return (
    <section className="flex shrink-0 grow flex-col overflow-hidden rounded-[18px] border border-line bg-surface">
      {/* 제목 줄: 내 답안과 상태 이름표 */}
      <div className="flex items-center gap-2.5 border-b border-line bg-canvas px-5.5 py-3">
        <h3 className="text-base font-extrabold tracking-[-0.02em]">내 답안</h3>
        <AnswerStatusBadge status={status} />
      </div>
      <div className="min-h-60 flex-1 px-5.5 py-5">
        {content ? (
          <Markdown className="text-[15px] leading-[1.78] wrap-anywhere text-label">{content}</Markdown>
        ) : (
          <p className="text-sm text-muted">작성한 답안이 없어요.</p>
        )}
      </div>
    </section>
  )
}
