import { Check, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import { PATH } from '../../../../constants/paths.js'

const STEPS = [
  { label: '모집 마감', state: 'done' },
  { label: '답안 적합성 확인', state: 'active' },
  { label: 'AI 1차 평가', state: 'active' },
  { label: '통과 답안 공개', state: 'waiting' },
]

const STEP_STYLES = {
  done: 'border-green-line bg-green-bg text-green-ink',
  active: 'border-blue-line bg-blue-bg text-blue-ink',
  waiting: 'border-gray-line bg-gray-bg text-gray-ink',
}

// AI 평가가 끝나지 않은 문제에서 답안 목록 대신 보여 주는 안내
export default function EvaluatingNotice({ submissionCount }) {
  return (
    <section className="mt-4 flex flex-col items-center rounded-3xl border border-gray-line bg-surface px-6 py-14 text-center">
      <h2 className="text-lg font-extrabold tracking-tight">AI가 제출된 답안 {submissionCount}개를 평가하고 있어요</h2>
      <p className="mt-1.5 text-sm text-muted">평가가 모두 끝나면 통과한 답안을 익명 번호로 볼 수 있어요.</p>
      <ol className="mt-6 flex flex-wrap justify-center gap-2">
        {STEPS.map(({ label, state }) => (
          <li
            key={label}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-[13px] font-extrabold ${STEP_STYLES[state]}`}
          >
            {state === 'done' && <Check aria-hidden="true" size={14} strokeWidth={2.5} />}
            {state === 'active' && <LoaderCircle aria-hidden="true" size={14} className="animate-spin" />}
            {label}
          </li>
        ))}
      </ol>
      <Button as={Link} to={PATH.CORP_ANSWER} variant="outline" className="mt-7">
        답안 검토 목록으로
      </Button>
    </section>
  )
}
