import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import LoginForm from '../../../components/ui/auth/LoginForm.jsx'
import { PATH } from '../../../constants/paths.js'

// 기업 로그인
export default function CorpLoginPage() {
  return (
    <AuthSplitLayout
      title={'풀이로\n인재를 만나요'}
      description="우리 팀이 겪은 문제를 내고, 스펙 대신 풀이를 보고 먼저 연락하세요."
      variant="corp"
      homePath={PATH.CORP_HOME}
    >
      <LoginForm
        description="우리 팀이 실제로 겪은 문제를 내고, 스펙 대신 풀이로 인재를 만나세요."
        emailLabel="회사 이메일"
        memberRole="COMPANY"
      />
    </AuthSplitLayout>
  )
}
