import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import ForgotPasswordForm from '../../../components/ui/auth/ForgotPasswordForm.jsx'
import { PATH } from '../../../constants/paths.js'

export default function CorpForgotPasswordPage() {
  return (
    <AuthSplitLayout
      title={'풀이로\n인재를 만나요'}
      description="가입한 회사 이메일로 비밀번호 재설정 링크를 보내 드려요."
      variant="corp" homePath={PATH.CORP_HOME}
    >
      <ForgotPasswordForm memberRole="COMPANY" />
    </AuthSplitLayout>
  )
}
