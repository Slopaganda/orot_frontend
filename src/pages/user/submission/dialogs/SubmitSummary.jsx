// 제출 요약: 풀이 글자 수, AI 프롬프트 입력 여부, 첨부 개수
export default function SubmitSummary({ count, hasAiUsage, fileCount }) {
  const rows = [
    ['풀이', `${count.toLocaleString()}자`],
    ['AI 활용 프롬프트', hasAiUsage ? '입력함' : '없음'],
    ['첨부파일', `${fileCount}개`],
  ]

  return (
    <dl className="flex flex-col gap-2.5 rounded-2xl border-[1.5px] border-dashed border-field bg-canvas px-[18px] py-4 text-sm tabular-nums">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between">
          <dt className="text-muted">{label}</dt>
          <dd className="font-extrabold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
