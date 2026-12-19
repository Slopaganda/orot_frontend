import { useState } from 'react'
import { createPortal } from 'react-dom'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import { useUpdateMyCompany } from '../../../../hooks/useCompany.js'
import { errorMessage } from '../../../../utils/apiError.js'
import SaveConfirmDialog from './SaveConfirmDialog.jsx'

// 글자 수 제한. 서버의 산업 분야, 기업 소개와 같다
const INDUSTRY_MAX = 30
const INTRODUCTION_MAX = 1000

// '기업 소개' 탭. 산업 분야와 기업 소개를 적는다
// - company: 내 기업 정보 응답. 여기서는 industry, introduction, verificationStatus를 쓴다
export default function CompanyIntroForm({ company }) {
  // 적고 있는 값. 처음에는 불러온 값으로 채운다. 아직 안 적었으면 null이라 빈 칸으로 둔다
  const [industry, setIndustry] = useState(company.industry ?? '')
  const [introduction, setIntroduction] = useState(company.introduction ?? '')

  // 두 칸을 모두 채웠는지. 공백만 적으면 안 채운 것으로 본다
  const filled = industry.trim() !== '' && introduction.trim() !== ''

  // 심사 중인지. 심사 중에는 서버가 수정을 막아서 고치지 못하게 잠근다
  const underReview = company.verificationStatus === 'PENDING'

  // 저장 요청. mutate로 보내고, isPending은 보내는 중인 상태를 나타낸다.
  const save = useUpdateMyCompany()

  // 저장 전 확인 창이 열려 있는지
  const [asking, setAsking] = useState(false)

  // 확인 창을 열어 둔 사이 심사 중이 되면 창을 닫는다. 심사 중에는 확인 창이 쓰는 문구가 없다
  if (underReview && asking) setAsking(false)

  // 확인 창에서 신청·수정을 누르면 창을 닫고 저장한다
  const handleConfirm = () => {
    setAsking(false)

    // 확인 창을 열어 둔 사이 심사 중이 되었으면 보내지 않는다
    if (underReview) return

    save.mutate({ industry, introduction })
  }

  // 입력을 고치면 지난 실패 문구를 지운다
  const clearError = () => {
    if (save.isError) save.reset()
  }

  // 저장에 실패했을 때 보여 줄 문구. code가 있는 응답만 서버 문구를 쓴다
  const saveError = save.error ? errorMessage(save.error, '저장하지 못했어요. 잠시 후 다시 시도해 주세요.') : ''

  return (
    <div className="flex flex-col gap-3.5">
      {/* 산업 분야: 한 줄 입력칸과 글자 수 */}
      <section className="rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
        <FieldLabel id="company-industry" title="산업 분야" text="산업 분야는 필수 입력이에요" tone="orange" />
        <input
          id="company-industry"
          type="text"
          required
          maxLength={INDUSTRY_MAX}
          // 저장 중이거나 심사 중에는 고치지 못하게 잠근다
          readOnly={save.isPending || underReview}
          value={industry}
          onChange={(e) => {
            clearError()
            setIndustry(e.target.value)
          }}
          placeholder="예) 클라우드 인프라 · 개발자 도구"
          className="min-h-12.5 w-full rounded-xl border border-line px-4 text-[15px]"
        />
        <p className="mt-2 text-right text-xs text-muted tabular-nums">
          {industry.length} / {INDUSTRY_MAX}
        </p>
      </section>

      {/* 기업 소개: 여러 줄 입력칸과 글자 수 */}
      <section className="rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
        <FieldLabel id="company-introduction" title="기업 소개" text="기업 소개는 필수 입력이에요" tone="orange" />
        <textarea
          id="company-introduction"
          required
          rows={6}
          maxLength={INTRODUCTION_MAX}
          // 저장 중이거나 심사 중에는 고치지 못하게 잠근다
          readOnly={save.isPending || underReview}
          value={introduction}
          onChange={(e) => {
            clearError()
            setIntroduction(e.target.value)
          }}
          placeholder="어떤 서비스를 만드는 팀인지, 개발 문화는 어떤지 소개해 주세요."
          className="min-h-50 w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] leading-[1.7]"
        />
        <p className="mt-2 text-right text-xs text-muted tabular-nums">
          {introduction.length} / {INTRODUCTION_MAX.toLocaleString()}
        </p>
      </section>

      <div className="flex flex-col gap-2.5 text-center md:flex-row md:items-center md:justify-between md:gap-4 md:text-left">
        {/* 저장에 실패했을 때만 글이 나온다 */}
        <p role="alert" className="text-[13px] font-semibold text-error">{saveError}</p>
        {/* 두 칸을 채워야 눌린다. 저장 중에는 두 번 보내지 않게 막고, 심사 중에는 저장하지 못한다 */}
        <Button
          disabled={!filled || save.isPending || underReview}
          onClick={() => setAsking(true)}
          className="min-h-12.5 w-full flex-none rounded-[12px] text-[15px] font-extrabold md:w-40"
        >
          {save.isPending ? '저장 중…' : '저장'}
        </Button>
      </div>

      {/* 저장 확인 창: 저장 버튼을 누르면 상태에 맞는 문구로 먼저 묻는다 */}
      {asking &&
        !underReview &&
        createPortal(
          <SaveConfirmDialog
            status={company.verificationStatus}
            onConfirm={handleConfirm}
            onCancel={() => setAsking(false)}
          />,
          document.body,
        )}

      {/* 저장 완료 창. 닫으면 저장 요청의 성공 상태를 지운다 */}
      {/* createPortal: 두 창은 폼 안이 아니라 화면 맨 바깥(document.body)에 그린다. 폼이 숨겨져도 창은 보인다 */}
      {save.isSuccess &&
        createPortal(
          <ConfirmDialog id="saved-dialog" title="저장이 완료됐어요" onCancel={save.reset}>
            <Button onClick={save.reset}>확인</Button>
          </ConfirmDialog>,
          document.body,
        )}
    </div>
  )
}
