import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import ResetPasswordForm from '../../../components/ui/auth/ResetPasswordForm.jsx'
import { PATH } from '../../../constants/paths.js'

export default function CorpResetPasswordPage() {
  return (
    <AuthSplitLayout
      title={'풀이로\n인재를 만나요'}
      description="새 비밀번호를 설정하고 기업 계정으로 다시 로그인해 주세요."
      variant="corp" homePath={PATH.CORP_HOME}
    >
      <ResetPasswordForm memberRole="COMPANY" />
    </AuthSplitLayout>
  )
}
