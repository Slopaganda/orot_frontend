import { Lock } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import { toFullDateText } from '../../../../utils/date.js'
import { toBusinessNumberText } from '../utils/businessNumber.js'

// '기업 정보' 탭. 가입할 때 적은 값이라 보기만 하고 고칠 수 없다
export default function CompanyBasicInfo({ company }) {
  const rows = [
    { label: '기업명', value: company.companyName },
    { label: '사업자등록번호', value: toBusinessNumberText(company.businessNumber) },
    { label: '가입 일시', value: toFullDateText(new Date(company.joinedAt)) },
  ]

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 md:px-5.5 md:py-5">
      <div className="mb-3.5 flex items-center gap-2">
        <h2 className="text-base font-extrabold">기업 정보</h2>
        <Badge tone="blue" className="py-0.5">수정 불가</Badge>
      </div>

      <dl className="flex flex-col gap-4">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt className="mb-2 text-[13px] font-bold text-label">{label}</dt>
            <dd className="flex min-h-[46px] items-center justify-between rounded-[10px] border border-line px-3.5 text-[14.5px] font-semibold text-label tabular-nums">
              {value}
              <Lock aria-hidden="true" size={16} className="flex-none text-muted" />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
