import { Building2, ChevronRight } from 'lucide-react'

// 문제 상세의 출제 기업 한 줄 카드. 기업명과 업종을 보여 주고, 누르면 기업 정보 창이 열린다
export default function ProblemCompanyButton({ company, onClick }) {
  const { companyName, industry } = company

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={`출제 기업 ${companyName} 정보 보기`}
      className="flex w-full cursor-pointer items-center gap-3 rounded-[20px] border border-line bg-surface px-4 py-3 text-left transition hover:border-point lg:rounded-[22px]"
    >
      {/* 건물 아이콘 */}
      <span className="flex size-9 flex-none items-center justify-center rounded-[10px] bg-point-light text-point">
        <Building2 aria-hidden="true" size={18} />
      </span>

      {/* 출제 기업, 기업명과 업종 */}
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-muted">출제 기업</span>
        <span className="mt-0.5 flex items-baseline gap-2">
          <b className="truncate text-[15px] font-extrabold tracking-[-0.02em]">{companyName}</b>
          {industry && <span className="flex-none text-xs font-medium text-muted">{industry}</span>}
        </span>
      </span>

      <ChevronRight aria-hidden="true" size={18} className="flex-none text-muted" />
    </button>
  )
}
