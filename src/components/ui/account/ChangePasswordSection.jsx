import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { useChangePassword } from '../../../hooks/useAccount.js'
import { getPasswordError } from '../../../utils/password.js'
import Button from '../Button.jsx'
import Input from '../Input.jsx'
import NoticeBox from '../NoticeBox.jsx'
import PasswordFields from '../auth/PasswordFields.jsx'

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
export default function ChangePasswordSection() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('')
  const change = useChangePassword()

  const canSubmit = currentPassword !== '' && !getPasswordError(newPassword) && newPassword === newPasswordConfirm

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
    <section aria-labelledby="change-password-title">
      <h2 id="change-password-title" className="text-lg font-extrabold tracking-tight">
        비밀번호 변경
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 max-w-[480px]">
        <label htmlFor="current-password" className="mb-2 block text-[13px] font-bold text-label">
          현재 비밀번호
        </label>
        <Input
          id="current-password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />

        <p className="mb-2 mt-4 text-[13px] font-bold text-label">새 비밀번호</p>
        <PasswordFields
          password={newPassword}
          passwordConfirm={newPasswordConfirm}
          onPasswordChange={setNewPassword}
          onPasswordConfirmChange={setNewPasswordConfirm}
        />

        {change.isError && (
          <p role="alert" className="mt-2.5 text-[13px] text-error">
            {getErrorMessage(change.error)}
          </p>
        )}

        {change.isSuccess && (
          <NoticeBox tone="green" icon={CircleCheck} role="status" className="mt-3">
            <p>비밀번호를 바꿨어요.</p>
          </NoticeBox>
        )}

        <Button type="submit" disabled={!canSubmit || change.isPending} className="mt-4">
          {change.isPending ? '바꾸는 중...' : '비밀번호 바꾸기'}
        </Button>
      </form>
    </section>
  )
}
