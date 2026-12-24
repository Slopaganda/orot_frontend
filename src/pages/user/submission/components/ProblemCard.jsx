import { Building2, FileText } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import ProblemCompanyDialog from '../../../../components/ui/ProblemCompanyDialog.jsx'
import ProblemDialog from '../../../../components/ui/ProblemDialog.jsx'

// 문제 카드. 위에서부터 분야, 제목, 태그를 보여 주고, 오른쪽 버튼으로 문제 내용을 창에서 본다
export default function ProblemCard({ problem }) {
  // 문제 보기 창이 열려 있는지
  const [open, setOpen] = useState(false)

  // 출제 기업 창이 열려 있는지
  const [companyOpen, setCompanyOpen] = useState(false)

  // 태그는 없을 수 있다
  const tags = problem.tags ?? []

  return (
    <section
      aria-label="문제"
      className="flex shrink-0 items-center justify-between gap-4 rounded-[18px] border border-line bg-surface px-5.5 py-3.5"
    >
      <div className="min-w-0">
        {/* 분야 */}
        <div className="mb-2 flex flex-wrap gap-1.5">
          {problem.fieldNames.map((name) => (
            <FieldChip key={name} name={name} />
          ))}
        </div>
        <h1 className="text-xl leading-snug font-extrabold tracking-tight break-keep">{problem.title}</h1>
        {/* 태그 */}
        {tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-lg border border-line bg-surface px-2.75 py-1 text-xs font-bold text-label"
              >
                #{tag}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 오른쪽 버튼들. 출제 기업 정보는 응답에 있을 때만 보인다 */}
      <div className="flex flex-none items-center gap-2">
        {problem.company && (
          <Button
            variant="outline"
            size="sm"
            className="inline-flex items-center gap-1.5 whitespace-nowrap"
            onClick={() => setCompanyOpen(true)}
          >
            <Building2 aria-hidden="true" size={14} />
            출제 기업
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          className="inline-flex items-center gap-1.5 whitespace-nowrap"
          onClick={() => setOpen(true)}
        >
          <FileText aria-hidden="true" size={14} />
          문제 보기
        </Button>
      </div>

      {/* 창은 풀이 상세와 같은 것을 쓴다. 창이 쓰는 이름(problemTitle)에 맞춰 넘긴다 */}
      {companyOpen && <ProblemCompanyDialog company={problem.company} onClose={() => setCompanyOpen(false)} />}
      {open && <ProblemDialog detail={{ ...problem, problemTitle: problem.title }} onClose={() => setOpen(false)} />}
    </section>
  )
}
