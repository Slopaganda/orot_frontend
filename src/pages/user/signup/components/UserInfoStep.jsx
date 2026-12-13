import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import { INPUT_STYLE } from '../../../../components/ui/formStyles.js'
import PasswordFields from '../../../../components/ui/PasswordFields.jsx'
import { useCheckDuplicate, useSignupUser } from '../../../../hooks/useSignup.js'
import { getPasswordError } from '../../../../utils/password.js'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 구직자 가입 2단계: 비밀번호, 닉네임, 동의
// - email, emailToken: 1단계에서 인증한 값
// - onBack: 1단계로 돌아가기, onEmailExpired: 이메일 인증을 처음부터 다시 하기
export default function UserInfoStep({ email, emailToken, onBack, onEmailExpired }) {
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [nickname, setNickname] = useState('')
  const [agreeEmail, setAgreeEmail] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const checkNickname = useCheckDuplicate()
  const signup = useSignupUser()

  const trimmedNickname = nickname.trim()
  const isValidNickname = trimmedNickname.length >= 2 && trimmedNickname.length <= 20

  // 확인한 뒤 닉네임을 고쳤다면 이전 결과는 쓰지 않는다
  const isChecked = checkNickname.isSuccess && checkNickname.variables.value === trimmedNickname
  const isAvailable = isChecked && checkNickname.data.available
  const isPasswordReady = getPasswordError(password) === null && password === passwordConfirm
  const canSubmit = isPasswordReady && isAvailable && agreeEmail && agreeTerms && !signup.isPending
  const isEmailExpired = signup.error?.response?.data?.code === 'EMAIL_NOT_VERIFIED'

  const handleNicknameChange = (e) => {
    setNickname(e.target.value)
    checkNickname.reset()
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
      { email, password, nickname: trimmedNickname, emailToken },
      {
        onError: (error) => {
          if (error.response?.data?.code === 'DUPLICATE_NICKNAME') checkNickname.reset()
        },
      },
    )
  }

  // 가입은 끝났는데 자동 로그인만 실패한 경우
  if (signup.isSuccess && !signup.data) {
    return (
      <div role="status" className="text-center text-sm">
        <p className="font-bold text-success">✓ 가입이 완료됐어요</p>
        <Link to="/login" className="mt-3 inline-block font-extrabold">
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

      <label htmlFor="signup-nickname" className="mb-2 mt-4 block text-[13px] font-bold text-label">
        닉네임
      </label>
      <div className="flex gap-2">
        <input
          id="signup-nickname"
          autoComplete="nickname"
          maxLength={20}
          placeholder="2~20자"
          value={nickname}
          readOnly={signup.isPending}
          onChange={handleNicknameChange}
          className={INPUT_STYLE}
        />
        <Button
          onClick={() => checkNickname.mutate({ type: 'NICKNAME', value: trimmedNickname })}
          disabled={!isValidNickname || checkNickname.isPending}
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
          {isAvailable ? '✓ 사용할 수 있는 닉네임이에요' : '이미 사용 중인 닉네임이에요'}
        </p>
      )}
      {checkNickname.isError && (
        <p role="alert" className="mt-1.5 text-[13px] text-error">
          {getSignupErrorMessage(checkNickname.error)}
        </p>
      )}

      <div className="mt-[22px] flex flex-col gap-3 border-t border-line pt-[18px] text-[13.5px]">
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={agreeEmail}
            onChange={(e) => setAgreeEmail(e.target.checked)}
            className="mt-px h-[18px] w-[18px] flex-none accent-ink"
          />
          <span>
            <b>이메일 제공 동의 (필수)</b>
            <br />
            <span className="text-[12.5px] text-muted">
              기업이 풀이를 보고 연락처를 요청하면, 이 이메일이 그 기업에만 전달돼요.
            </span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="mt-px h-[18px] w-[18px] flex-none accent-ink"
          />
          <b>이용약관 및 개인정보 처리방침 동의 (필수)</b>
        </label>
      </div>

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

      <div className="mt-6 flex gap-2">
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
