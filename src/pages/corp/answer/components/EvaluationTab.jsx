import Badge from '../../../../components/ui/Badge.jsx'

// AI 평가 탭. 요약과 필수·탈락 기준 판정, 답안에서 옮긴 근거를 보여 준다
export default function EvaluationTab({ evaluation }) {
  const { companySummary, required, disqualifying } = evaluation

  return (
    <>
      {companySummary && (
        <p className="rounded-2xl bg-canvas px-4 py-3.5 text-sm leading-7 whitespace-pre-line wrap-anywhere">
          {companySummary}
        </p>
      )}
      {required && (
        <VerdictCard
          title="필수 기준"
          good={required.met}
          verdict={required.met ? '충족' : '미충족'}
          quote={required.quote}
          reason={required.reason}
        />
      )}
      {disqualifying && (
        <VerdictCard
          title="탈락 기준"
          good={!disqualifying.triggered}
          verdict={disqualifying.triggered ? '해당' : '해당 없음'}
          quote={disqualifying.quote}
          reason={disqualifying.reason}
        />
      )}
      <p className="mt-6 text-[12.5px] text-muted">
        AI가 1차로 평가한 결과예요. 최종 판단은 직접 확인해 주세요.
      </p>
    </>
  )
}

// 기준 하나의 판정 카드
function VerdictCard({ title, good, verdict, quote, reason }) {
  return (
    <section className="mt-4 rounded-2xl border border-line px-4 py-3.5">
      <div className="flex items-center justify-between gap-2.5">
        <h3 className="text-[15px] font-extrabold">{title}</h3>
        <Badge className={good ? 'bg-green-bg text-green-ink' : 'bg-red-bg text-red-ink'}>{verdict}</Badge>
      </div>
      {quote && (
        <blockquote className="mt-2.5 border-l-2 border-green-line pl-3 text-[13px] leading-6 whitespace-pre-line wrap-anywhere text-label">
          {quote}
        </blockquote>
      )}
      <p className="mt-2 text-[13px] leading-6 whitespace-pre-line wrap-anywhere text-muted">{reason}</p>
    </section>
  )
}
