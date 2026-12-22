import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import Button from '../../../components/ui/Button.jsx'
import PasswordFields from '../../../components/ui/auth/PasswordFields.jsx'
import { PATH } from '../../../constants/paths.js'
import { useResetPassword } from '../../../hooks/useAuth.js'
import { getPasswordError } from '../../../utils/password.js'

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다. 링크 문제(INVALID_RESET_TOKEN)는 화면에서 따로 보여 준다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'PASSWORD_CONFIRM_MISMATCH') return '비밀번호가 서로 달라요.'
  if (data?.code === 'INVALID_INPUT') return data.message
  return '잠시 후 다시 시도해 주세요.'
}

// 메일 링크로 들어오는 비밀번호 재설정 (/reset-password?token=...)
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const reset = useResetPassword()

  // 만료·사용 완료·잘못된 링크. 다시 해도 같아서 새 링크를 받게 한다
  const isLinkInvalid = !token || reset.error?.response?.data?.code === 'INVALID_RESET_TOKEN'
  const canSubmit = !getPasswordError(password) && password === passwordConfirm

  // 실패한 뒤 비밀번호를 고치면 이전 오류를 지운다. 보내는 중에는 지우지 않는다
  const clearError = () => {
    if (reset.isError) reset.reset()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    reset.mutate({ token, newPassword: password, newPasswordConfirm: passwordConfirm })
  }

  return (
    <AuthSplitLayout title={'새 비밀번호를\n정해 주세요'} description="다른 기기에서는 모두 로그아웃돼요.">
      <div className="w-full max-w-[400px]">
        <h1 className="text-2xl font-extrabold tracking-tight">비밀번호 재설정</h1>

        {reset.isSuccess && (
          <>
            <p role="status" className="mt-6 text-[13px] font-bold text-success-ink">
              비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.
            </p>
            <Link
              to={PATH.LOGIN}
              className="mt-5 flex min-h-11 w-full items-center justify-center rounded-[10px] border border-ink bg-ink text-[14.5px] font-bold text-surface"
            >
              로그인하러 가기
            </Link>
          </>
        )}

        {!reset.isSuccess && isLinkInvalid && (
          <>
            <p role="alert" className="mt-6 text-[13px] text-error-ink">
              재설정 링크가 만료됐거나 올바르지 않아요. 새 링크를 받아 주세요.
            </p>
            <Link
              to={PATH.FORGOT_PASSWORD}
              className="mt-5 flex min-h-11 w-full items-center justify-center rounded-[10px] border border-ink bg-ink text-[14.5px] font-bold text-surface"
            >
              재설정 메일 다시 받기
            </Link>
          </>
        )}

        {!reset.isSuccess && !isLinkInvalid && (
          <form onSubmit={handleSubmit} className="mt-6">
            <PasswordFields
              password={password}
              passwordConfirm={passwordConfirm}
              onPasswordChange={(value) => {
                clearError()
                setPassword(value)
              }}
              onPasswordConfirmChange={(value) => {
                clearError()
                setPasswordConfirm(value)
              }}
            />

            {reset.isError && (
              <p role="alert" className="mt-2.5 text-[13px] text-error-ink">
                {getErrorMessage(reset.error)}
              </p>
            )}

            <Button type="submit" disabled={!canSubmit || reset.isPending} className="mt-5 w-full">
              {reset.isPending ? '바꾸는 중...' : '비밀번호 바꾸기'}
            </Button>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  )
}
