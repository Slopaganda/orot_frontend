import { ChevronLeft, ChevronRight } from 'lucide-react'

// 번호를 한 번에 몇 개씩 묶어 보여 줄지
const GROUP_SIZE = 3

// 문제 목록의 페이지 번호. 화면에는 1부터 보이고, page와 onChange는 서버처럼 0부터 센다
// - page: 지금 페이지, totalPages: 전체 페이지 수. 한 쪽뿐이면 그리지 않는다
// - 이전·다음 화살표는 묶음 단위로 건너뛴다. 이전은 앞 묶음의 마지막, 다음은 뒤 묶음의 처음으로 간다
export default function ProblemPagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  // 지금 페이지가 속한 묶음의 처음과 끝
  const first = Math.floor(page / GROUP_SIZE) * GROUP_SIZE
  const last = Math.min(totalPages - 1, first + GROUP_SIZE - 1)
  const pages = Array.from({ length: last - first + 1 }, (_, i) => first + i)

  const base = 'flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full text-[13.5px] font-bold ring-1 ring-ink/5'

  return (
    <nav aria-label="페이지" className="mt-6 flex justify-center gap-1.5">
      <button type="button" aria-label="이전 페이지" disabled={first === 0} onClick={() => onChange(first - 1)} className={`${base} bg-surface text-muted disabled:cursor-default disabled:opacity-40`}>
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
          className={`${base} ${p === page ? 'bg-ink text-surface' : 'bg-surface text-muted'}`}
        >
          {p + 1}
        </button>
      ))}
      <button type="button" aria-label="다음 페이지" disabled={last === totalPages - 1} onClick={() => onChange(last + 1)} className={`${base} bg-surface text-muted disabled:cursor-default disabled:opacity-40`}>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  )
}
