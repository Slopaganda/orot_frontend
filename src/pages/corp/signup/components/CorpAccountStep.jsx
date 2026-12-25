import { useState } from 'react'
import Badge from '../../../../components/ui/Badge.jsx'
import Button from '../../../../components/ui/Button.jsx'
import PasswordFields from '../../../../components/ui/auth/PasswordFields.jsx'
import { getPasswordError } from '../../../../utils/password.js'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 기업 가입 3단계: 확인한 기업·이메일 요약, 비밀번호 설정과 약관 동의
export default function CorpAccountStep({
  business, isVerified, isBusy, isSubmitting, error, onBack, onSubmit, onEmailExpired,
}) {
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const isPasswordReady = getPasswordError(password) === null && password === passwordConfirm
  const canSubmit = isVerified && isPasswordReady && agreeTerms && !isBusy
  const isEmailExpired = error?.response?.data?.code === 'EMAIL_NOT_VERIFIED'
  const formattedNumber = business.businessNumber.replace(/^(\d{3})(\d{2})(\d{5})$/, '$1-$2-$3')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (canSubmit) onSubmit(password)
  }

  return (
    <form onSubmit={handleSubmit}>
      <section aria-labelledby="account-summary-title" className="rounded-xl border border-line px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="account-summary-title" className="text-[13px] font-extrabold">가입 정보</h2>
          <Badge tone={isVerified ? 'success' : 'neutral'} className="rounded-full text-[11px]">
            {isVerified ? '사업자 확인 완료' : '사업자 확인 필요'}
          </Badge>
        </div>
        <dl className="mt-2 space-y-1 text-[12.5px]">
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
            <dt className="text-muted">기업명</dt>
            <dd className="break-words font-bold">{business.companyName}</dd>
          </div>
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
            <dt className="text-muted">사업자등록번호</dt>
            <dd className="font-bold">{formattedNumber}</dd>
          </div>
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
            <dt className="text-muted">로그인 이메일</dt>
            <dd className="break-all font-bold">{business.email}</dd>
          </div>
        </dl>
      </section>

      <fieldset disabled={isBusy} className="mt-5 min-w-0">
        <legend className="mb-3 text-[15px] font-extrabold">비밀번호 설정</legend>
        <PasswordFields
          password={password} passwordConfirm={passwordConfirm}
          onPasswordChange={setPassword} onPasswordConfirmChange={setPasswordConfirm}
        />
        <label className="mt-[18px] flex cursor-pointer items-start gap-2.5 text-[13px]">
          <input
            type="checkbox" checked={agreeTerms} onChange={(event) => setAgreeTerms(event.target.checked)}
            className="mt-px h-[18px] w-[18px] flex-none accent-ink"
          />
          <b>이용약관 및 개인정보 처리방침 동의 (필수)</b>
        </label>
      </fieldset>

      {error && <p role="alert" className="mt-3 text-[13px] text-error">{getSignupErrorMessage(error)}</p>}
      {isEmailExpired && (
        <Button onClick={onEmailExpired} variant="text" size="sm" className="mt-1 px-0">
          이메일 다시 인증하기
        </Button>
      )}

      <div className="mt-6 flex gap-2">
        <Button onClick={onBack} disabled={isBusy} variant="outline" className="min-w-[112px] whitespace-nowrap">이전</Button>
        <Button type="submit" disabled={!canSubmit} className="flex-1 py-3.5">
          {isSubmitting ? '가입 중...' : '가입하기'}
        </Button>
      </div>
      <p className="mt-2.5 text-center text-[12px] leading-relaxed text-muted">
        가입 후 운영자 승인을 받으면 문제를 게시할 수 있어요.
      </p>
    </form>
  )
}
