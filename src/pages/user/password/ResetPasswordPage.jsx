import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import ResetPasswordForm from '../../../components/ui/auth/ResetPasswordForm.jsx'

export default function ResetPasswordPage() {
  return (
    <AuthSplitLayout title={'새 비밀번호를\n정해 주세요'} description="다른 기기에서는 모두 로그아웃돼요.">
      <ResetPasswordForm />
    </AuthSplitLayout>
  )
}
