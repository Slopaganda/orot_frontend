import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import { INPUT_STYLE } from '../../../../components/ui/formStyles.js'
import PasswordFields from '../../../../components/ui/PasswordFields.jsx'
import { useCheckDuplicate, useSignupCompany } from '../../../../hooks/useSignup.js'
import { getPasswordError } from '../../../../utils/password.js'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 기업 가입 2단계: 비밀번호, 기업 정보, 동의
// - email, emailToken: 1단계에서 인증한 값
// - onBack: 1단계로 돌아가기, onEmailExpired: 이메일 인증을 처음부터 다시 하기
export default function CorpInfoStep({ email, emailToken, onBack, onEmailExpired }) {
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [businessNumber, setBusinessNumber] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const checkNumber = useCheckDuplicate()
  const signup = useSignupCompany()

  const trimmedName = companyName.trim()
  const isValidNumber = businessNumber.length === 10
  // 확인한 뒤 번호를 고쳤다면 이전 결과는 쓰지 않는다
  const isChecked = checkNumber.isSuccess && checkNumber.variables.value === businessNumber
  const isAvailable = isChecked && checkNumber.data.available
  const isPasswordReady = getPasswordError(password) === null && password === passwordConfirm
  const canSubmit = isPasswordReady && trimmedName !== '' && isAvailable && agreeTerms && !signup.isPending
  const isEmailExpired = signup.error?.response?.data?.code === 'EMAIL_NOT_VERIFIED'

  // 숫자가 아닌 글자(하이픈 등)를 지운 뒤 10자리까지만 남긴다
  const handleNumberChange = (e) => {
    setBusinessNumber(e.target.value.replace(/\D/g, '').slice(0, 10))
    checkNumber.reset()
    signup.reset()
  }

  const handleExpired = () => {
    signup.reset()
    onEmailExpired()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canSubmit) return

    signup.mutate(
      { email, password, companyName: trimmedName, businessNumber, emailToken },
      {
        onError: (error) => {
          if (error.response?.data?.code === 'DUPLICATE_BUSINESS_NUMBER') checkNumber.reset()
        },
      },
    )
  }

  // 가입은 끝났는데 자동 로그인만 실패한 경우
  if (signup.isSuccess && !signup.data) {
    return (
      <div role="status" className="text-center text-sm">
        <p className="font-bold text-success">✓ 가입이 완료됐어요</p>
        <Link to="/corp/login" className="mt-3 inline-block font-extrabold">
          로그인하러 가기
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <PasswordFields
        password={password}
        passwordConfirm={passwordConfirm}
        onPasswordChange={setPassword}
        onPasswordConfirmChange={setPasswordConfirm}
      />

      <div className="mt-5 rounded-xl bg-canvas p-[18px]">
        <h2 className="mb-3 text-[15px] font-extrabold">기업 정보</h2>

        <label htmlFor="signup-company-name" className="mb-2 block text-[13px] font-bold text-label">
          기업명
        </label>
        <input
          id="signup-company-name"
          autoComplete="organization"
          maxLength={50}
          value={companyName}
          readOnly={signup.isPending}
          onChange={(e) => setCompanyName(e.target.value)}
          className={INPUT_STYLE}
        />

        <label htmlFor="signup-business-number" className="mb-2 mt-3 block text-[13px] font-bold text-label">
          사업자등록번호
        </label>
        <div className="flex gap-2">
          <input
            id="signup-business-number"
            inputMode="numeric"
            placeholder="하이픈 없이 숫자 10자리"
            value={businessNumber}
            readOnly={signup.isPending}
            onChange={handleNumberChange}
            className={INPUT_STYLE}
          />
          <Button
            onClick={() => checkNumber.mutate({ type: 'BUSINESS_NUMBER', value: businessNumber })}
            disabled={!isValidNumber || checkNumber.isPending}
            variant="outline"
            className="min-w-[112px] whitespace-nowrap"
          >
            중복 확인
          </Button>
        </div>

        {isChecked && (
          <p
            role="status"
            className={`mt-1.5 text-[12.5px] font-semibold ${isAvailable ? 'text-success' : 'text-error'}`}
          >
            {isAvailable ? '✓ 사용할 수 있는 번호예요' : '이미 등록된 사업자등록번호예요'}
          </p>
        )}
        {checkNumber.isError && (
          <p role="alert" className="mt-1.5 text-[13px] text-error">
            {getSignupErrorMessage(checkNumber.error)}
          </p>
        )}
      </div>

      <label className="mt-[18px] flex cursor-pointer items-start gap-2.5 text-[13.5px]">
        <input
          type="checkbox"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          className="mt-px h-[18px] w-[18px] flex-none accent-ink"
        />
        <b>이용약관 및 개인정보 처리방침 동의 (필수)</b>
      </label>

      {signup.isError && (
        <p role="alert" className="mt-3 text-[13px] text-error">
          {getSignupErrorMessage(signup.error)}
        </p>
      )}
      {isEmailExpired && (
        <button type="button" onClick={handleExpired} className="mt-1 cursor-pointer text-[13px] font-extrabold">
          이메일 다시 인증하기
        </button>
      )}

      <div className="mt-[22px] flex gap-2">
        <Button
          onClick={onBack}
          disabled={signup.isPending}
          variant="outline"
          className="min-w-[112px] whitespace-nowrap"
        >
          이전
        </Button>
        <Button type="submit" disabled={!canSubmit} className="flex-1 py-3.5">
          {signup.isPending ? '가입 중...' : '가입하기'}
        </Button>
      </div>
    </form>
  )
}
