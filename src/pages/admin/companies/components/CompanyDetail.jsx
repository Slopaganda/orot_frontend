import { Building2 } from 'lucide-react'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import Button from '../../../../components/ui/Button.jsx'
import { toFullDateText } from '../../../../utils/date.js'
import { toImageUrl } from '../../../../utils/imageUrl.js'
import { toBusinessNumberText } from '../../../corp/info/utils/businessNumber.js'
import StatusBadge from './StatusBadge.jsx'

// 고른 기업의 상세와 승인, 반려 버튼
// - onProcess: 'APPROVED' 또는 'REJECTED'를 넘겨 확인 창을 연다
export default function CompanyDetail({ company, onProcess }) {
  const { companyName, businessNumber, email, industry, introduction, imageUrl, requestedAt } = company

  const fields = [
    { label: '사업자등록번호', value: toBusinessNumberText(businessNumber) },
    { label: '가입 이메일', value: email },
    { label: '신청 일시', value: toFullDateText(new Date(requestedAt)) },
    { label: '산업 분야', value: industry },
    { label: '기업 소개', value: introduction },
  ]

  return (
    <aside className="flex min-w-0 flex-col rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5 lg:min-h-0">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 text-[19px] font-extrabold">{companyName}</h2>
        <StatusBadge status={company.verificationStatus} />
      </div>

      {/* 이름과 버튼은 두고 이 안만 스크롤한다 */}
      <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain scrollbar-card">
        <div className="mt-3.5 flex h-30 items-center justify-center overflow-hidden rounded-2xl bg-canvas text-muted">
          {imageUrl ? (
            <img src={toImageUrl(imageUrl)} alt={`${companyName} 대표 이미지`} className="h-full w-full object-cover" />
          ) : (
            <Building2 aria-hidden="true" size={40} strokeWidth={1.5} />
          )}
        </div>

        <dl>
          {fields.map(({ label, value }) => (
            <div key={label}>
              <dt className="mt-4">
                <FieldLabel title={label} />
              </dt>
              <dd className="whitespace-pre-wrap wrap-anywhere rounded-xl bg-canvas px-3.5 py-2.5 font-bold text-label">
                {value || '-'}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-4.5 flex gap-2">
        <Button variant="dangerOutline" className="flex-1" onClick={() => onProcess('REJECTED')}>
          반려
        </Button>
        <Button className="flex-1" onClick={() => onProcess('APPROVED')}>
          승인
        </Button>
      </div>
    </aside>
  )
}
