import { Check } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import Button from '../../../../components/ui/Button.jsx'
import Input from '../../../../components/ui/Input.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 기업 가입 2단계: 사업자 정보 확인을 마친 뒤 계정 설정으로 이동한다.
export default function CorpInfoStep({
  business, onChange, onVerify, isVerified, isVerifying, isBusy, error, onBack, onNext, onEmailExpired,
}) {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const canVerify = business.companyName.trim() !== '' && business.businessNumber.length === 10
    && business.representativeName.trim() !== '' && business.openingDate !== ''
    && business.openingDate <= today && !isBusy
  const isEmailExpired = error?.response?.data?.code === 'EMAIL_NOT_VERIFIED'

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isBusy) return
    if (isVerified) onNext()
    else if (canVerify) onVerify()
  }

  return (
    <form onSubmit={handleSubmit}>
      <section aria-labelledby="business-info-title" className="rounded-xl border border-line p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="business-info-title" className="text-[15px] font-extrabold">사업자 정보 확인</h2>
          <Badge tone={isVerified ? 'success' : 'neutral'} className="rounded-full text-[11px]">
            {isVerified ? '확인 완료' : '확인 필요'}
          </Badge>
        </div>
        <p id="business-info-help" className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
          사업자등록증에 적힌 정보를 입력해 주세요.
        </p>

        <fieldset disabled={isBusy} aria-describedby="business-info-help" className="mt-4 min-w-0 space-y-3.5">
          <div>
            <label htmlFor="signup-company-name" className="mb-2 block text-[13px] font-bold text-label">기업명</label>
            <Input
              id="signup-company-name" autoComplete="organization" maxLength={50}
              placeholder="사업자등록증의 상호명" value={business.companyName}
              onChange={(event) => onChange('companyName', event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="signup-business-number" className="mb-2 block text-[13px] font-bold text-label">사업자등록번호</label>
            <Input
              id="signup-business-number" inputMode="numeric" autoComplete="off"
              placeholder="하이픈 없이 숫자 10자리" value={business.businessNumber}
              onChange={(event) => onChange('businessNumber', event.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="signup-representative-name" className="mb-2 block text-[13px] font-bold text-label">대표자명</label>
              <Input
                id="signup-representative-name" autoComplete="off" maxLength={100}
                placeholder="사업자등록증의 대표자명" value={business.representativeName}
                onChange={(event) => onChange('representativeName', event.target.value)}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="signup-opening-date" className="mb-2 block text-[13px] font-bold text-label">개업일자</label>
              <Input
                id="signup-opening-date" type="date" max={today}
                aria-describedby="opening-date-help" value={business.openingDate}
                onChange={(event) => onChange('openingDate', event.target.value)}
              />
            </div>
          </div>
        </fieldset>
        <p id="opening-date-help" className="mt-2 text-[12px] leading-relaxed text-muted">
          개업일자는 사업자등록증의 ‘개업연월일’을 입력해 주세요.
        </p>

        <Button onClick={onVerify} disabled={!canVerify || isVerified} variant="outline" className="mt-4 w-full">
          {isVerifying ? '사업자 확인 중...' : isVerified ? '사업자 확인 완료' : '사업자 확인'}
        </Button>
        <div aria-live="polite">
          {isVerified ? (
            <NoticeBox tone="green" icon={Check} role="status" className="mt-3">
              사업자 정보가 일치하고, 가입 가능한 번호예요.
            </NoticeBox>
          ) : error ? (
            <p role="alert" className="mt-3 text-[12.5px] leading-relaxed text-error">{getSignupErrorMessage(error)}</p>
          ) : (
            <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
              국세청 정보 일치 여부와 영업 상태를 확인한 뒤 가입 중복을 확인해요.
            </p>
          )}
        </div>
      </section>

      {isEmailExpired && (
        <Button onClick={onEmailExpired} variant="text" size="sm" className="mt-2 px-0">
          이메일 다시 인증하기
        </Button>
      )}
      <div className="mt-[22px] flex gap-2">
        <Button onClick={onBack} disabled={isBusy} variant="outline" className="min-w-[96px]">이전</Button>
        <Button type="submit" disabled={!isVerified || isBusy} className="flex-1 py-3.5">다음</Button>
      </div>
      {!isVerified && (
        <p className="mt-2.5 text-center text-[12px] text-muted">
          사업자 확인을 마치면 계정 설정으로 넘어갈 수 있어요.
        </p>
      )}
    </form>
  )
}
