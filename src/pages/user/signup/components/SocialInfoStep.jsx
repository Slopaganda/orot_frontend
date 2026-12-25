import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import Input from '../../../../components/ui/Input.jsx'
import { useCheckDuplicate } from '../../../../hooks/useSignup.js'
import { useSignupSocial } from '../../../../hooks/useSocialSignup.js'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 소셜 가입의 닉네임과 동의. 가입하면 바로 로그인된다
export default function SocialInfoStep({ email }) {
  const [nickname, setNickname] = useState('')
  const [agreeEmail, setAgreeEmail] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const checkNickname = useCheckDuplicate()
  const signup = useSignupSocial()

  const trimmedNickname = nickname.trim()
  const isValidNickname = trimmedNickname.length >= 2 && trimmedNickname.length <= 20
  const isAvailable = checkNickname.isSuccess && checkNickname.data.available
  const canSubmit = isAvailable && agreeEmail && agreeTerms && !signup.isPending

  const handleNicknameChange = (e) => {
    setNickname(e.target.value)
    checkNickname.reset()
    signup.reset()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canSubmit) return

    signup.mutate(
      { nickname: trimmedNickname },
      {
        onError: (error) => {
          if (error.response?.data?.code === 'DUPLICATE_NICKNAME') checkNickname.reset()
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="social-signup-email" className="mb-2 block text-[13px] font-bold text-label">
        이메일
      </label>
      <Input id="social-signup-email" type="email" value={email} readOnly className="bg-canvas text-muted" />

      <label htmlFor="social-nickname" className="mb-2 mt-4 block text-[13px] font-bold text-label">
        닉네임
      </label>
      <div className="flex gap-2">
        <Input
          id="social-nickname"
          autoComplete="nickname"
          maxLength={20}
          placeholder="2~20자"
          value={nickname}
          readOnly={checkNickname.isPending || signup.isPending}
          onChange={handleNicknameChange}
        />
        <Button
          onClick={() => checkNickname.mutate({ type: 'NICKNAME', value: trimmedNickname })}
          disabled={!isValidNickname || checkNickname.isPending || signup.isPending}
          variant="outline"
          className="min-w-[112px] whitespace-nowrap"
        >
          중복 확인
        </Button>
      </div>

      {checkNickname.isSuccess && (
        <p
          role="status"
          className={`mt-1.5 text-[12.5px] font-semibold ${isAvailable ? 'text-success-ink' : 'text-error-ink'}`}
        >
          {isAvailable ? '✓ 사용할 수 있는 닉네임이에요' : '이미 사용 중인 닉네임이에요'}
        </p>
      )}
      {checkNickname.isError && (
        <p role="alert" className="mt-1.5 text-[13px] text-error-ink">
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
        <p role="alert" className="mt-3 text-[13px] text-error-ink">
          {getSignupErrorMessage(signup.error)}
        </p>
      )}

      <Button type="submit" disabled={!canSubmit} className="mt-6 w-full py-3.5">
        {signup.isPending ? '가입 중...' : '가입하기'}
      </Button>
    </form>
  )
}
