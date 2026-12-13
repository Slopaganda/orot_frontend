import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'

// 글자 수 제한. 서버의 산업 분야, 기업 소개와 같다
const INDUSTRY_MAX = 30
const INTRODUCTION_MAX = 1000

// 입력칸 아래의 안내 문구. 인증 상태마다 다르다
function toFootText(status, filled) {
  if (status === 'PENDING') return '심사 중에도 내용을 수정할 수 있습니다'
  if (status === 'REJECTED') return '내용을 수정하여 저장하면 다시 신청됩니다'
  if (status === 'APPROVED') return ''
  return filled ? '저장하면 인증이 신청됩니다' : '산업 분야와 기업 소개를 모두 작성하면 저장할 수 있습니다'
}

// '기업 소개' 탭. 산업 분야와 기업 소개를 적는다
// - company: 내 기업 정보 응답. 여기서는 industry, introduction, verificationStatus를 쓴다
export default function CompanyIntroForm({ company }) {
  // 적고 있는 값. 처음에는 불러온 값으로 채운다. 아직 안 적었으면 null이라 빈 칸으로 둔다
  const [industry, setIndustry] = useState(company.industry ?? '')
  const [introduction, setIntroduction] = useState(company.introduction ?? '')

  const filled = industry.trim() !== '' && introduction.trim() !== ''

  return (
    <div className="flex flex-col gap-3.5">
      <section className="rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
        <FieldLabel id="company-industry" title="산업 분야" text="산업 분야는 필수 입력이에요" tone="rust" />
        <input
          id="company-industry"
          type="text"
          required
          maxLength={INDUSTRY_MAX}
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder="예) 클라우드 인프라 · 개발자 도구"
          className="min-h-12.5 w-full rounded-xl border border-line px-4 text-[15px]"
        />
        <p className="mt-2 text-right text-xs text-muted tabular-nums">
          {industry.length} / {INDUSTRY_MAX}
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
        <FieldLabel id="company-introduction" title="기업 소개" text="기업 소개는 필수 입력이에요" tone="rust" />
        <textarea
          id="company-introduction"
          required
          rows={6}
          maxLength={INTRODUCTION_MAX}
          value={introduction}
          onChange={(e) => setIntroduction(e.target.value)}
          placeholder="어떤 서비스를 만드는 팀인지, 개발 문화는 어떤지 소개해 주세요."
          className="min-h-50 w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] leading-[1.7]"
        />
        <p className="mt-2 text-right text-xs text-muted tabular-nums">
          {introduction.length} / {INTRODUCTION_MAX.toLocaleString()}
        </p>
      </section>

      <div className="flex flex-col gap-2.5 text-center md:flex-row md:items-center md:justify-between md:gap-4 md:text-left">
        <p className="text-[13px] font-semibold text-muted">{toFootText(company.verificationStatus, filled)}</p>
        {/* 저장 API가 생기기 전까지 누를 수 없다 */}
        <Button disabled className="min-h-12.5 w-full flex-none rounded-[12px] md:w-40 text-[15px] font-extrabold">
          저장
        </Button>
      </div>
    </div>
  )
}
