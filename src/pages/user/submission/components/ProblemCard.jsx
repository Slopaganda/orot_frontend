import { ChevronDown, Lock } from 'lucide-react'
import Markdown from './Markdown.jsx'

// 문제 카드. 접으면 한 줄 안내, 펼치면 상황과 요구사항 (평가 기준은 없음)
export default function ProblemCard({ problem, isPrivate, folded, onToggle }) {
  return (
    <section aria-label="문제" className="rounded-[18px] bg-surface px-7 py-[22px] ring-1 ring-line">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            {problem.fieldNames.map((name) => (
              <span
                key={name}
                className="inline-flex items-center rounded-full border border-point-line bg-point-light px-[11px] py-1 text-[12.5px] font-extrabold text-point"
              >
                {name}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-xs font-bold text-label ring-1 ring-line ring-inset">
              {isPrivate ? (
                <>
                  <Lock aria-hidden="true" size={12} strokeWidth={2.2} />
                  비공개 · 참여 후 {problem.timeLimitMinutes}분
                </>
              ) : (
                '공개 문제'
              )}
            </span>
          </div>

          <p className="mt-3 text-[13.5px] font-bold text-muted">{problem.companyName}</p>
          <h1 className="mt-0.5 break-keep text-2xl leading-[1.3] font-extrabold tracking-tight">{problem.title}</h1>
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!folded}
          className="inline-flex min-h-10 flex-none cursor-pointer items-center gap-1.5 rounded-[10px] px-2.5 text-[13.5px] font-bold text-muted hover:bg-canvas hover:text-ink"
        >
          {folded ? '문제 펼치기' : '문제 접기'}
          <ChevronDown aria-hidden="true" size={16} strokeWidth={2.2} className={folded ? '' : 'rotate-180'} />
        </button>
      </div>

      {folded ? (
        <p className="mt-3 break-keep text-sm text-muted">문제 상황과 요구사항은 펼쳐서 볼 수 있어요 · 평가 기준은 출제 기업만 볼 수 있어요</p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-9 border-t border-line pt-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-base font-extrabold tracking-tight">문제 상황</h2>
            <Markdown className="mt-2 text-[15px] leading-[1.78] text-label">{problem.situation ?? ''}</Markdown>
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight">문제 요구사항</h2>
            <Markdown className="mt-2 text-[14.5px] leading-[1.7] text-label">{problem.requirement ?? ''}</Markdown>
            <p className="mt-3 text-[12.5px] text-muted">평가 기준은 출제 기업만 볼 수 있어요.</p>
          </div>
        </div>
      )}
    </section>
  )
}
