import Badge from '../../../../components/ui/Badge.jsx'

// AI 평가 탭. 요약과 항목별 판정, 답안에서 옮긴 근거를 보여 준다
export default function EvaluationTab({ evaluation }) {
  const { companySummary, required, disqualifying } = evaluation

  return (
    <>
      {companySummary && (
        <p className="rounded-2xl bg-canvas px-4 py-3.5 text-sm leading-7 whitespace-pre-line wrap-anywhere">
          {companySummary}
        </p>
      )}
      <VerdictList
        title="필수 항목"
        items={required.map((item) => ({ ...item, good: item.met, verdict: item.met ? '충족' : '미충족' }))}
      />
      <VerdictList
        title="탈락 항목"
        items={disqualifying.map((item) => ({
          ...item,
          good: !item.triggered,
          verdict: item.triggered ? '해당' : '해당 없음',
        }))}
      />
      <p className="mt-6 text-[12.5px] text-muted">
        AI가 1차로 평가한 결과예요. 최종 판단은 직접 확인해 주세요.
      </p>
    </>
  )
}

function VerdictList({ title, items }) {
  if (items.length === 0) return null

  return (
    <section className="mt-6">
      <h3 className="text-[15px] font-extrabold">{title}</h3>
      <ul className="mt-2.5 flex flex-col gap-2.5">
        {items.map(({ id, item, good, verdict, quote, reason }) => (
          <li key={id} className="rounded-2xl border border-line px-4 py-3.5">
            <div className="flex items-start gap-2.5 text-sm leading-6">
              <b className="flex-none font-extrabold text-muted">{id}</b>
              <b className="min-w-0 flex-1 font-bold wrap-anywhere">{item}</b>
              <Badge className={good ? 'bg-green-bg text-green-ink' : 'bg-red-bg text-red-ink'}>{verdict}</Badge>
            </div>
            {quote && (
              <blockquote className="mt-2.5 border-l-2 border-green-line pl-3 text-[13px] leading-6 whitespace-pre-line wrap-anywhere text-label">
                {quote}
              </blockquote>
            )}
            <p className="mt-2 text-[13px] leading-6 wrap-anywhere text-muted">{reason}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
