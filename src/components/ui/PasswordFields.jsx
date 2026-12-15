import { getPasswordError } from '../../utils/password.js'
import { INPUT_STYLE } from './formStyles.js'

// 비밀번호와 비밀번호 확인 입력칸, 규칙과 일치 여부 안내까지 보여 준다
// - password, passwordConfirm: 입력값 (부모가 들고 있다)
// - onPasswordChange, onPasswordConfirmChange: 값이 바뀔 때 부르는 함수
export default function PasswordFields({ password, passwordConfirm, onPasswordChange, onPasswordConfirmChange }) {
  const passwordError = password ? getPasswordError(password) : null
  const isMatch = passwordConfirm !== '' && password === passwordConfirm

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="signup-password" className="mb-2 block text-[13px] font-bold text-label">
            비밀번호
          </label>
          <input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            aria-describedby="signup-password-help"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            className={INPUT_STYLE}
          />
        </div>
        <div>
          <label htmlFor="signup-password-confirm" className="mb-2 block text-[13px] font-bold text-label">
            비밀번호 확인
          </label>
          <input
            id="signup-password-confirm"
            type="password"
            autoComplete="new-password"
            aria-describedby="signup-password-help"
            value={passwordConfirm}
            onChange={(e) => onPasswordConfirmChange(e.target.value)}
            className={INPUT_STYLE}
          />
        </div>
      </div>

      <div id="signup-password-help" aria-live="polite" className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
        {passwordConfirm !== '' && (
          <p className={`font-bold ${isMatch ? 'text-success' : 'text-error'}`}>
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
