import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import Input from '../../../../components/ui/Input.jsx'
import { useSendSocialEmailCode, useVerifySocialEmailCode } from '../../../../hooks/useSocialSignup.js'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 소셜 가입의 이메일 인증. email은 서비스가 알려 준 이메일이라 바꿀 수 없고, 없으면(null) 직접 입력받는다
export default function SocialEmailStep({ email: providerEmail }) {
  const [email, setEmail] = useState(providerEmail ?? '')
  const [code, setCode] = useState('')
  const sendCode = useSendSocialEmailCode()
  const verifyCode = useVerifySocialEmailCode()

  const isSent = sendCode.isSuccess
  const isBusy = sendCode.isPending || verifyCode.isPending

  const handleEmailChange = (e) => {
    setEmail(e.target.value.trim())
    setCode('')
    sendCode.reset()
    verifyCode.reset()
  }

  const handleSend = () => {
    setCode('')
    verifyCode.reset()
    sendCode.mutate({ email })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isBusy) return

    if (isSent) verifyCode.mutate({ email, code })
    else handleSend()
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="social-email" className="mb-2 block text-[13px] font-bold text-label">
        이메일
      </label>
      <div className="flex gap-2">
        <Input
          id="social-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          readOnly={Boolean(providerEmail) || isBusy}
          onChange={handleEmailChange}
        />
        <Button
          type={isSent ? 'button' : 'submit'}
          onClick={isSent ? handleSend : undefined}
          disabled={!email || isBusy}
          variant="outline"
          className="min-w-[112px] whitespace-nowrap"
        >
          {isSent ? '재발송' : '인증번호 받기'}
        </Button>
      </div>

      {sendCode.isError && (
        <p role="alert" className="mt-2 text-[13px] text-error-ink">
          {getSignupErrorMessage(sendCode.error)}
        </p>
      )}

      {isSent && (
        <>
          <p role="status" className="mt-2 text-[12.5px] font-semibold text-success-ink">
            ✓ 인증번호를 보냈어요. {Math.floor(sendCode.data.expiresInSeconds / 60)}분 안에 입력해 주세요.
          </p>

          <label htmlFor="social-code" className="mb-2 mt-4 block text-[13px] font-bold text-label">
            인증번호
          </label>
          <Input
            id="social-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="6자리 숫자"
            value={code}
            readOnly={isBusy}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ''))
              verifyCode.reset()
            }}
            className="tracking-[0.2em]"
          />

          {verifyCode.isError && (
            <p role="alert" className="mt-2 text-[13px] text-error-ink">
              {getSignupErrorMessage(verifyCode.error)}
            </p>
          )}
          <p className="mt-2 text-[12.5px] text-muted">메일이 안 보이면 스팸함을 확인해 주세요.</p>

          <Button type="submit" disabled={code.length !== 6 || isBusy} className="mt-6 w-full py-3.5">
            {verifyCode.isPending ? '확인하는 중...' : '확인'}
          </Button>
        </>
      )}
    </form>
  )
}
