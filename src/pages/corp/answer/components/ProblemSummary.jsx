import { Clock, Mail, UserCheck, Users } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { toFullDateText } from '../../../../utils/date.js'
import ProblemDrawer from './ProblemDrawer.jsx'

// 상세 위쪽의 문제 정보. 버튼을 누르면 문제와 평가 기준이 옆에 열린다
export default function ProblemSummary({ problem }) {
  const [open, setOpen] = useState(false)
  const reviewable = problem.reviewState === 'REVIEWABLE'

  // 숫자 칸들. 평가가 끝나면 통과 수와 이메일 요청 수가 더 붙는다
  const counts = [
    { icon: Users, label: '제출', value: problem.submissionCount },
    ...(reviewable
      ? [
          { icon: UserCheck, label: 'AI 1차 평가 통과', value: problem.passCount },
          { icon: Mail, label: '이메일 요청', value: problem.contactCount },
        ]
      : []),
  ]

  return (
    <section className="mt-3 rounded-3xl border border-gray-line bg-surface px-5 py-3.5 sm:px-6">
      <div className="flex flex-wrap items-center gap-1.5">
        {problem.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[22px] font-extrabold tracking-[-0.03em]">{problem.title}</h1>
          {/* 마감 시각과 숫자들. 숫자는 아이콘과 함께 굵게 보여 준다 */}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" size={14} className="flex-none text-corp-text-4" />
              {toFullDateText(new Date(problem.deadlineAt))} 마감
            </span>
            {counts.map(({ icon: Icon, label, value }) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <Icon aria-hidden="true" size={14} className="flex-none text-corp-text-4" />
                {label}
                <b className="font-extrabold text-ink">{value}</b>
              </span>
            ))}
          </div>
        </div>
        <Button variant="outline" onClick={() => setOpen(true)}>
          문제 · 평가 기준 보기
        </Button>
      </div>
      {open && <ProblemDrawer problem={problem} onClose={() => setOpen(false)} />}
    </section>
  )
}
