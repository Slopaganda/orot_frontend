import { Lock } from 'lucide-react'
import { toFullDateText } from '../../../../utils/date.js'
import { toBusinessNumberText } from '../utils/businessNumber.js'

// '기업 정보' 탭. 가입할 때 적은 값이라 보기만 하고 고칠 수 없다
// - company: 내 기업 정보 응답. 여기서는 companyName, businessNumber, joinedAt을 쓴다
export default function CompanyBasicInfo({ company }) {
  const rows = [
    { label: '기업명', value: company.companyName },
    { label: '사업자등록번호', value: toBusinessNumberText(company.businessNumber) },
    { label: '가입 일시', value: toFullDateText(new Date(company.joinedAt)) },
  ]

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-base font-extrabold">기업 정보</h2>
        <span className="inline-flex items-center gap-1.25 rounded-full bg-point-light px-2.5 py-1 text-xs font-extrabold text-point ring-1 ring-point-line ring-inset">
          <Lock aria-hidden="true" size={12} />
          가입 정보 · 수정 불가
        </span>
      </div>

      <dl className="flex flex-col gap-3.5">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="mb-1.5 text-[12.5px] font-bold text-muted">{label}</dt>
            <dd className="flex min-h-12.5 items-center justify-between rounded-xl border border-line px-4 text-[15px] font-semibold text-label tabular-nums">
              {value}
              <Lock aria-hidden="true" size={16} className="flex-none text-muted" />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
