import Button from '../../../../../components/ui/Button.jsx'
import Input from '../../../../../components/ui/Input.jsx'
import { useSendWithdrawCode } from '../../../../../hooks/useAccount.js'
import { getSignupErrorMessage } from '../../../../../utils/signupError.js'

// 비밀번호가 없는 회원의 탈퇴 본인 확인 칸. 가입한 이메일로 인증번호를 받아 입력한다
export default function WithdrawCodeField({ code, onCodeChange, disabled }) {
  const sendCode = useSendWithdrawCode()

  return (
    <div>
      <label htmlFor="withdraw-code" className="mb-2 block text-[13px] font-bold text-label">
        인증번호
      </label>
      <div className="flex gap-2">
        <Input
          id="withdraw-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="6자리 숫자"
          value={code}
          readOnly={disabled}
          onChange={(event) => onCodeChange(event.target.value.replace(/\D/g, ''))}
        />
        <Button
          onClick={() => {
            onCodeChange('')
            sendCode.mutate()
          }}
          disabled={disabled || sendCode.isPending}
          variant="outline"
          className="min-w-[112px] whitespace-nowrap"
        >
          {sendCode.isSuccess ? '재발송' : '인증번호 받기'}
        </Button>
      </div>

      {sendCode.isSuccess && (
        <p role="status" className="mt-2 text-[12.5px] font-semibold text-success-ink">
          ✓ 메일로 보냈어요. {Math.floor(sendCode.data.expiresInSeconds / 60)}분 안에 입력해 주세요.
        </p>
      )}
      {sendCode.isError && (
        <p role="alert" className="mt-2 text-[13px] text-error-ink">
          {getSignupErrorMessage(sendCode.error)}
        </p>
      )}
    </div>
  )
}
