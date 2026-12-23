import { Clock, FileText, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import { submissionSolvePath } from '../../../../../constants/paths.js'
import { toDeadlineText, toFullDateText } from '../../../../../utils/date.js'
import ProblemDialog from '../../../../../components/ui/ProblemDialog.jsx'

// 풀이 상세의 문제 카드. 기업명·제목·시각만 보여 주고(분야는 창 안에), 공개 문제면 오른쪽 버튼으로 문제 내용을 창에서 본다
export default function ProblemCard({ detail }) {
  // 문제 보기 창이 열려 있는지
  const [open, setOpen] = useState(false)

  // 지금 주소. 이어서 풀다가 나가면 이 화면으로 돌아온다
  const { pathname, search } = useLocation()

  return (
    <section className="flex shrink-0 items-center justify-between gap-4 rounded-[18px] border border-line bg-surface px-5.5 py-3.5">
      <div className="min-w-0">
        {/* 기업명, 제목, 시각. 분야는 문제 보기 창에서 보여 준다 */}
        <p className="text-[13px] font-bold text-muted">{detail.companyName}</p>
        <h3 className="mt-0.5 text-xl leading-snug font-extrabold tracking-tight break-keep">{detail.problemTitle}</h3>
        {/* 마감 시각과 제출 시각. 제출하지 않았으면 마감만 남는다 */}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold text-muted tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden="true" size={14} />
            {toDeadlineText(new Date(detail.deadlineAt))}
          </span>
          {detail.submittedAt && (
            <span className="inline-flex items-center gap-1.5">
              <Send aria-hidden="true" size={14} />
              {toFullDateText(new Date(detail.submittedAt))} 제출
            </span>
          )}
        </p>
      </div>

      {/* 오른쪽 버튼들. 작성 중이면 이어서 풀기, 공개 문제면 문제 보기 */}
      <div className="flex flex-none items-center gap-2">
        {detail.status === 'DRAFT' && (
          <Link
            to={submissionSolvePath(detail.submissionId)}
            state={{ from: `${pathname}${search}` }}
            className="text-sm font-bold underline underline-offset-4"
          >
            이어서 풀기
          </Link>
        )}
        {detail.isPublic && (
          <Button
            variant="outline"
            size="sm"
            className="inline-flex items-center gap-1.5 whitespace-nowrap"
            onClick={() => setOpen(true)}
          >
            <FileText aria-hidden="true" size={14} />
            문제 보기
          </Button>
        )}
      </div>
      {open && <ProblemDialog detail={detail} onClose={() => setOpen(false)} />}
    </section>
  )
}
