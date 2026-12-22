import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { toDeadlineText } from '../../../../utils/date.js'
import ProblemDrawer from './ProblemDrawer.jsx'
import ReviewStateBadge from './ReviewStateBadge.jsx'

// 상세 위쪽의 문제 정보. 버튼을 누르면 문제와 평가 기준이 옆에 열린다
export default function ProblemSummary({ problem }) {
  const [open, setOpen] = useState(false)
  const reviewable = problem.reviewState === 'REVIEWABLE'

  const meta = [
    toDeadlineText(new Date(problem.deadlineAt)),
    `제출된 답안 ${problem.submissionCount}`,
    ...(reviewable ? [`AI 1차 평가 통과 ${problem.passCount}`, `이메일 요청 ${problem.contactCount}`] : []),
  ]

  return (
    <section className="mt-3 rounded-3xl border border-gray-line bg-surface p-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-1.5">
        <ReviewStateBadge state={problem.reviewState} />
        {problem.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-[-0.03em]">{problem.title}</h1>
          <p className="mt-1.5 text-sm text-muted tabular-nums">{meta.join(' · ')}</p>
        </div>
        <Button variant="outline" onClick={() => setOpen(true)}>
          문제 · 평가 기준 보기
        </Button>
      </div>
      {open && <ProblemDrawer problem={problem} onClose={() => setOpen(false)} />}
    </section>
  )
}
