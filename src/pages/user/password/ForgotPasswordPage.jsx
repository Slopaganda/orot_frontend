import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import ForgotPasswordForm from '../../../components/ui/auth/ForgotPasswordForm.jsx'

export default function ForgotPasswordPage() {
  return (
    <AuthSplitLayout title={'비밀번호를\n잊으셨나요?'} description="가입한 이메일로 재설정 링크를 보내 드려요.">
      <ForgotPasswordForm />
    </AuthSplitLayout>
  )
}
