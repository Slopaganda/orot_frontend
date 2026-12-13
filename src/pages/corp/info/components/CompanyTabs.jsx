import { useState } from 'react'
import CompanyBasicInfo from './CompanyBasicInfo.jsx'
import CompanyIntroForm from './CompanyIntroForm.jsx'

// 탭 목록
const TABS = [
  { id: 'info', label: '기업 정보' },
  { id: 'intro', label: '기업 소개' },
]

// 오른쪽 칸. '기업 정보'와 '기업 소개' 탭을 오간다
// - company: 내 기업 정보 응답
export default function CompanyTabs({ company }) {
  // 지금 고른 탭
  const [tab, setTab] = useState('info')

  return (
    <section className="rounded-[22px] bg-surface p-2 shadow-sm ring-1 ring-ink/5 md:rounded-[26px] md:p-3">
      <div className="flex flex-col gap-3.5 rounded-2xl bg-canvas px-3.5 py-4 md:rounded-[20px] md:p-6">
        <div role="tablist" aria-label="기업 정보 보기" className="flex gap-1 md:gap-1.5">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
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

        {/* 탭을 오가도 적던 내용이 남도록, 지우지 않고 안 고른 쪽만 숨긴다 */}
        <div role="tabpanel" hidden={tab !== 'info'}>
          <CompanyBasicInfo company={company} />
        </div>
        <div role="tabpanel" hidden={tab !== 'intro'}>
          <CompanyIntroForm company={company} />
        </div>
      </div>
    </section>
  )
}
