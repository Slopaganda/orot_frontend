import { BadgeCheck, Lock } from 'lucide-react'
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
    <>
      <section className="rounded-[18px] border border-line bg-surface p-4 md:px-5.5 md:py-5">
        <h2 className="mb-3.5 text-lg font-extrabold tracking-[-0.02em]">기업 정보</h2>

        <dl className="flex flex-col gap-4">
          {rows.map(({ label, value }) => (
            <div key={label}>
              <dt className="mb-2 text-sm font-bold text-muted">{label}</dt>
              <dd className="flex min-h-12 items-center justify-between rounded-xl border border-line px-4.5 text-[15px] font-semibold text-label tabular-nums">
                {value}
                <Lock aria-hidden="true" size={16} className="flex-none text-muted" />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 승인된 기업만 카드 아래에 알린다. 다른 상태는 어느 탭에서나 보이게 위쪽 띠가 알린다 */}
      {company.verificationStatus === 'APPROVED' && (
        <section className="mt-3.5 flex items-center gap-3.5 rounded-[18px] border border-line bg-surface px-4 py-3.5 md:px-5.5 md:py-4">
          <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-green-bg text-green-ink md:size-11">
            <BadgeCheck aria-hidden="true" size={22} />
          </span>
          <div className="min-w-0 break-keep">
            <p className="text-base font-extrabold tracking-[-0.01em]">인증된 기업이에요</p>
            <p className="mt-0.5 text-[13.5px] text-muted">
              이제 실무 문제를 출제하고, 통과한 답안을 받아 볼 수 있어요
            </p>
          </div>
        </section>
      )}
    </>
  )
}
