import { useState } from 'react'
import { Clock } from 'lucide-react'
import { toShortDateText } from '../../../../utils/date.js'
import ChangePasswordSection from '../../../../components/ui/account/ChangePasswordSection.jsx'
import WithdrawSection from '../../../../components/ui/account/WithdrawSection.jsx'
import CompanyBasicInfo from './CompanyBasicInfo.jsx'
import CompanyIntroForm from './CompanyIntroForm.jsx'

// 탭 목록
const TABS = [
  { id: 'info', label: '기업 정보' },
  { id: 'intro', label: '기업 소개' },
  { id: 'account', label: '계정 설정' },
]

// 오른쪽 칸. '기업 정보'와 '기업 소개' 탭을 오간다
// - company: 내 기업 정보 응답
export default function CompanyTabs({ company }) {
  const { verificationStatus, updatedAt } = company

  // 마지막 저장 안내. 인증 전이면 저장한 적이 없다
  const savedText =
    verificationStatus === 'NOT_REQUESTED'
      ? '아직 저장하지 않았어요'
      : updatedAt && `마지막 저장 ${toShortDateText(new Date(updatedAt))}`

  // 지금 고른 탭
  const [tab, setTab] = useState('info')

  // 좌우 방향키로 옆 탭을 고르고 커서도 옮긴다. 끝에서는 반대쪽 끝으로 간다
  const moveTab = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = TABS.findIndex(({ id }) => id === tab)
    const next = TABS[(index + step + TABS.length) % TABS.length].id
    setTab(next)
    document.getElementById(`company-tab-${next}`).focus()
  }

  return (
    <section className="rounded-[22px] bg-surface p-2 shadow-sm ring-1 ring-ink/5 md:rounded-[26px] md:p-3">
      <div className="flex flex-col gap-3.5 rounded-2xl bg-canvas px-3.5 py-4 md:rounded-[20px] md:p-6">
        {/* 탭 줄. 마지막 저장 시각은 오른쪽에, 좁은 화면에서는 아랫줄에 놓는다 */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div role="tablist" aria-label="기업 정보 보기" className="flex w-full gap-1 md:w-auto md:gap-1.5">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                id={`company-tab-${id}`}
                type="button"
                role="tab"
                aria-controls={`company-panel-${id}`}
                // Tab 키로는 고른 탭에만 들어간다. 다른 탭은 방향키로 옮긴다
                tabIndex={tab === id ? 0 : -1}
                onKeyDown={moveTab}
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`min-h-12 flex-1 cursor-pointer rounded-[14px] px-2.5 text-[15px] font-extrabold tracking-[-0.02em] md:min-h-14 md:flex-none md:px-5.5 md:text-[17px] ${
                  tab === id ? 'bg-ink text-surface' : 'text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {savedText && (
            <p className="ml-auto inline-flex items-center gap-1.25 text-[12.5px] font-semibold text-muted tabular-nums md:text-[13px]">
              <Clock aria-hidden="true" size={14} />
              {savedText}
            </p>
          )}
        </div>

        {/* 탭을 오가도 적던 내용이 남도록, 지우지 않고 안 고른 쪽만 숨긴다 */}
        <div id="company-panel-info" role="tabpanel" aria-labelledby="company-tab-info" hidden={tab !== 'info'}>
          <CompanyBasicInfo company={company} />
        </div>
        <div id="company-panel-intro" role="tabpanel" aria-labelledby="company-tab-intro" hidden={tab !== 'intro'}>
          <CompanyIntroForm company={company} />
        </div>
        <div
          id="company-panel-account"
          role="tabpanel"
          aria-labelledby="company-tab-account"
          hidden={tab !== 'account'}
          className="flex flex-col gap-10"
        >
          <ChangePasswordSection />
          <WithdrawSection />
        </div>
      </div>
    </section>
  )
}
