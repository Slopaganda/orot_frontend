import { MailCheck } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import { toFullDateText } from '../../../../utils/date.js'

const CONTACT_TAGS = {
  PROVIDED: {
    label: '이메일 받음',
    className: 'bg-surface text-gray-ink ring-1 ring-gray-line ring-inset',
    icon: MailCheck,
  },
  DENIED: { label: '비공개', className: 'bg-gray-bg text-gray-ink' },
}

// 왼쪽의 통과 답안 목록. 참여자는 익명 번호로만 보여 준다
export default function PassedAnswerList({ answers, selectedId, onSelect }) {
  return (
    <nav
      aria-label="통과 답안"
      className="rounded-3xl border border-gray-line bg-surface p-3 lg:flex lg:min-h-0 lg:flex-col"
    >
      <h2 className="px-2 pt-1 pb-2 text-sm font-extrabold">통과 답안 {answers.length}</h2>
      <ul className="flex flex-col gap-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {answers.map((answer) => {
          const tag = CONTACT_TAGS[answer.contactStatus]
          return (
            <li key={answer.submissionId}>
              <button
                type="button"
                aria-current={answer.submissionId === selectedId ? 'true' : undefined}
                onClick={() => onSelect(answer.submissionId)}
                className="flex w-full cursor-pointer items-center gap-2 rounded-2xl px-3.5 py-3 text-left hover:bg-corp-canvas aria-[current=true]:bg-corp-canvas"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  {/* 익명 번호는 왼쪽, 연락처 상태 알약은 같은 줄 오른쪽 끝에 둔다 */}
                  <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <b className="text-[15px] font-extrabold tabular-nums">{answer.anonymousNo}</b>
                    {tag && (
                      <Badge className={`items-center gap-1 ${tag.className}`}>
                        {tag.icon && <tag.icon aria-hidden="true" size={14} />}
                        {tag.label}
                      </Badge>
                    )}
                  </span>
                  <span className="text-xs whitespace-nowrap text-muted tabular-nums">
                    {toFullDateText(new Date(answer.submittedAt))} 제출
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
