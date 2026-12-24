import { useState } from 'react'
import { useChangePassword } from '../../../hooks/useAccount.js'
import { getPasswordError } from '../../../utils/password.js'
import Button from '../Button.jsx'
import Input from '../Input.jsx'
import PasswordFields from '../auth/PasswordFields.jsx'
import useAuthStore from '../../../stores/authStore.js'
import { getTokenSubject } from '../../../utils/jwt.js'

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'PASSWORD_MISMATCH') return '현재 비밀번호가 맞지 않아요.'
  if (data?.code === 'PASSWORD_UNCHANGED') return '새 비밀번호는 현재 비밀번호와 달라야 해요.'
  if (data?.code === 'INACTIVE_MEMBER') return '탈퇴했거나 비활성화된 계정이에요.'
  if (data?.code === 'INVALID_INPUT') return data.message
  return '잠시 후 다시 시도해 주세요.'
}

// 로그인한 상태에서 비밀번호를 바꾸는 칸. 바꿔도 로그인은 유지된다
function ChangePasswordForm({ compact }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('')
  const change = useChangePassword()

  const canSubmit = currentPassword !== '' && !getPasswordError(newPassword) && newPassword === newPasswordConfirm

  // 입력을 고치면 이전 요청의 결과를 지운다. 보내는 중에는 지우지 않는다
  const clearResult = () => {
    if (change.isError || change.isSuccess) change.reset()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    change.mutate(
      { currentPassword, newPassword },
      {
        // 성공하면 입력칸을 비워 비밀번호가 화면에 남지 않게 한다
        onSuccess: () => {
          setCurrentPassword('')
          setNewPassword('')
          setNewPasswordConfirm('')
        },
      },
    )
  }

  return (
    <section
      aria-labelledby="change-password-title"
      className={`rounded-[18px] border border-line bg-surface p-4 md:px-5.5 ${compact ? 'md:py-4' : 'md:py-5'}`}
    >
      <h2 id="change-password-title" className="text-lg font-extrabold tracking-[-0.02em]">
        비밀번호 변경
      </h2>

      <form onSubmit={handleSubmit} className="mt-3.5">
        {/* 보내는 동안 입력칸을 잠가, 응답을 기다리며 쓴 내용이 성공 뒤 비워질 때 같이 사라지지 않게 한다 */}
        <fieldset disabled={change.isPending} className="min-w-0">
          <label htmlFor="current-password" className="mb-2 block text-sm font-bold text-muted">
            현재 비밀번호
          </label>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            className="min-h-12 px-4.5 text-[15px]"
            value={currentPassword}
            onChange={(e) => {
              clearResult()
              setCurrentPassword(e.target.value)
            }}
          />

          <div className="mt-4">
            <PasswordFields
              labels={{ password: '새 비밀번호', confirm: '새 비밀번호 확인' }}
              password={newPassword}
              passwordConfirm={newPasswordConfirm}
              onPasswordChange={(value) => {
                clearResult()
                setNewPassword(value)
              }}
              onPasswordConfirmChange={(value) => {
                clearResult()
                setNewPasswordConfirm(value)
              }}
            />
          </div>
        </fieldset>

        {/* 결과 안내는 왼쪽, 버튼은 오른쪽 끝에 둔다 */}
        <div className="mt-4 flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="text-[13px]">
            {change.isError && (
              <p role="alert" className="text-error-ink">
                {getErrorMessage(change.error)}
              </p>
            )}
            {change.isSuccess && (
              <p role="status" className="font-bold text-success-ink">
                비밀번호를 바꿨어요.
              </p>
            )}
          </div>
          <Button type="submit" disabled={!canSubmit || change.isPending} className="w-full md:w-40">
            {change.isPending ? '바꾸는 중...' : '비밀번호 바꾸기'}
          </Button>
        </div>
      </form>
    </section>
  )
}

// 로그인한 계정이 바뀌면 입력하던 내용을 버리고 새로 만든다. 이전 계정의 비밀번호가 새 계정으로 나가지 않게 한다
// compact면 위아래 여백을 줄인다
export default function ChangePasswordSection({ compact = false }) {
  const subject = useAuthStore((state) => getTokenSubject(state.accessToken))

  return <ChangePasswordForm key={subject} compact={compact} />
}
