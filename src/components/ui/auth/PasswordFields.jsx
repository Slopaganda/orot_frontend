import { getPasswordError } from '../../../utils/password.js'
import Input from '../Input.jsx'

// 비밀번호와 비밀번호 확인 입력칸, 규칙과 일치 여부 안내까지 보여 준다
// labels로 입력칸 이름을 바꿀 수 있다. (예: 비밀번호 변경에서는 '새 비밀번호', '새 비밀번호 확인')
export default function PasswordFields({
  password,
  passwordConfirm,
  onPasswordChange,
  onPasswordConfirmChange,
  labels = { password: '비밀번호', confirm: '비밀번호 확인' },
}) {
  const passwordError = password ? getPasswordError(password) : null
  const isMatch = passwordConfirm !== '' && password === passwordConfirm

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="signup-password" className="mb-2 block text-[13px] font-bold text-label">
            {labels.password}
          </label>
          <Input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            aria-describedby="signup-password-help"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="signup-password-confirm" className="mb-2 block text-[13px] font-bold text-label">
            {labels.confirm}
          </label>
          <Input
            id="signup-password-confirm"
            type="password"
            autoComplete="new-password"
            aria-describedby="signup-password-help"
            value={passwordConfirm}
            onChange={(e) => onPasswordConfirmChange(e.target.value)}
          />
        </div>
      </div>

      <div id="signup-password-help" aria-live="polite" className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
        {passwordConfirm !== '' && (
          <p className={`font-bold ${isMatch ? 'text-green-ink' : 'text-error'}`}>
            {isMatch ? '✓ 비밀번호가 일치해요' : '비밀번호가 일치하지 않아요'}
          </p>
        )}
        <p className={passwordError ? 'text-error' : undefined}>
          {passwordError ?? '8자 이상, 영문과 숫자를 포함해 주세요.'}
        </p>
      </div>
    </div>
  )
}
