import { useEffect, useState } from 'react'
import { useSendEmailCode, useVerifyEmailCode } from '../../hooks/useSignup.js'
import { getSignupErrorMessage } from '../../utils/signupError.js'
import Button from './Button.jsx'
import { INPUT_STYLE } from './formStyles.js'

// 남은 초를 04:52 모양으로 바꾼다
function formatTime(seconds) {
  const minute = String(Math.floor(seconds / 60)).padStart(2, '0')
  const rest = String(seconds % 60).padStart(2, '0')

  return `${minute}:${rest}`
}

// 회원가입 1단계: 이메일 인증
// - email, onEmailChange: 입력한 이메일과 바꾸는 함수 (부모가 들고 있어야 2단계에서 돌아와도 남는다)
// - emailToken: 인증이 끝나면 생기는 가입용 토큰, onVerified(token): 인증이 끝났을 때 부른다
// - emailLabel: 이메일 칸 이름, onNext: 다음 단계로 가는 함수
export default function EmailVerifyStep({ emailLabel, email, onEmailChange, emailToken, onVerified, onNext }) {
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState(null) // 인증번호를 보낸 이메일
  const [expiresAt, setExpiresAt] = useState(0)
  const [now, setNow] = useState(0)
  const sendCode = useSendEmailCode()
  const verifyCode = useVerifyEmailCode()

  const isVerified = Boolean(emailToken)
  const isWaiting = sentTo !== null && !isVerified
  const isBusy = sendCode.isPending || verifyCode.isPending

  // 인증번호를 기다리는 동안 1초마다 현재 시각을 갱신해 남은 시간을 다시 계산
  useEffect(() => {
    if (!isWaiting) return

    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [isWaiting])

  const remaining = Math.max(0, Math.ceil((expiresAt - now) / 1000))
  const isExpired = isWaiting && remaining === 0

  // 보낸 인증번호에 관한 상태를 처음으로 돌린다
  const resetSend = () => {
    setSentTo(null)
    setCode('')
    sendCode.reset()
    verifyCode.reset()
  }

  // 이메일을 고치면 보낸 인증번호는 쓸 수 없으므로 처음 상태로 돌린다
  const handleEmailChange = (e) => {
    onEmailChange(e.target.value.trim())
    resetSend()
  }

  // 인증한 이메일을 바꾸려면 인증 토큰을 버리고 다시 인증한다
  const handleReset = () => {
    onVerified(null)
    resetSend()
  }

  const handleSend = () => {
    // 서버의 유효 시간은 응답 전에 시작하므로 요청한 시각부터 센다
    const requestedAt = Date.now()

    sendCode.mutate(
      { email },
      {
        onSuccess: ({ expiresInSeconds }) => {
          setSentTo(email)
          setNow(Date.now())
          setExpiresAt(requestedAt + expiresInSeconds * 1000)
          setCode('')
          verifyCode.reset()
        },
      },
    )
  }

  const handleVerify = () => {
    verifyCode.mutate({ email: sentTo, code }, { onSuccess: ({ emailToken: token }) => onVerified(token) })
  }

  return (
    <div>
      <label htmlFor="signup-email" className="mb-2 block text-[13px] font-bold text-label">
        {emailLabel}
      </label>
      <div className="flex gap-2">
        <input
          id="signup-email"
          type="email"
          autoComplete="email"
          value={email}
          readOnly={isVerified || isBusy}
          onChange={handleEmailChange}
          className={INPUT_STYLE}
        />
        {isVerified ? (
          <Button
            onClick={handleReset}
            disabled={!email || isBusy}
            variant="outline"
            className="min-w-[112px] whitespace-nowrap"
          >
            이메일 변경
          </Button>
        ) : (
          <Button
            onClick={handleSend}
            disabled={!email || isBusy}
            variant="outline"
            className="min-w-[112px] whitespace-nowrap"
          >
            {isWaiting ? '재발송' : '인증번호 받기'}
          </Button>
        )}
      </div>

      {sendCode.isError && (
        <p role="alert" className="mt-2 text-[13px] text-error">
          {getSignupErrorMessage(sendCode.error)}
        </p>
      )}
      {isWaiting && !sendCode.isError && (
        <p className="mt-2 text-[12.5px] font-semibold text-success">✓ 인증번호를 보냈어요 · {sentTo}</p>
      )}

      {isWaiting && (
        <>
          <label htmlFor="signup-code" className="mb-2 mt-4 block text-[13px] font-bold text-label">
            인증번호
          </label>
          <div className="flex gap-2">
            <input
              id="signup-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="6자리 숫자"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              className={`${INPUT_STYLE} tracking-[0.2em]`}
            />
            <Button
              onClick={handleVerify}
              disabled={code.length !== 6 || isExpired || isBusy}
              variant="outline"
              className="min-w-[112px] whitespace-nowrap"
            >
              확인
            </Button>
          </div>

          {verifyCode.isError && (
            <p role="alert" className="mt-2 text-[13px] text-error">
              {getSignupErrorMessage(verifyCode.error)}
            </p>
          )}
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
            {isExpired ? (
              '인증번호가 만료됐어요. 재발송을 눌러 새 번호를 받아 주세요.'
            ) : (
              <>
                메일로 받은 6자리 번호를 입력해 주세요 · 남은 시간 <b className="text-ink">{formatTime(remaining)}</b>
              </>
            )}
            <br />
            메일이 안 보이면 스팸함을 확인해 주세요.
          </p>
        </>
      )}

      {isVerified && (
        <p role="status" className="mt-4 rounded-xl bg-success/10 px-4 py-3.5 text-sm font-bold text-success">
          ✓ 이메일 인증이 완료됐어요
        </p>
      )}

      <Button onClick={onNext} disabled={!isVerified} className="mt-6 w-full py-3.5">
        다음
      </Button>
      {!isVerified && (
        <p className="mt-2.5 text-center text-[12.5px] text-muted">
          {isWaiting ? '인증번호를 확인하면 다음 단계로 넘어갈 수 있어요.' : '인증번호를 받아 이메일을 확인해 주세요.'}
        </p>
      )}
    </div>
  )
}
