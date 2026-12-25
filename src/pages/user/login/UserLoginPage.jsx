import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import LoginForm from '../../../components/ui/auth/LoginForm.jsx'
import SocialLogin from './components/SocialLogin.jsx'

// 구직자 로그인
export default function UserLoginPage() {
  return (
    <AuthSplitLayout
      title={'오롯이\n당신의 실력으로'}
      description="이름·학교·나이 말고, 직접 푼 실무 문제로 보여 주세요."
    >
      <div className="w-full max-w-[400px]">
        <LoginForm
          description="서류 없이 기업의 실무 문제를 풀고, 풀이로 먼저 연락받으세요."
          emailLabel="이메일"
          memberRole="USER"
        />
        <SocialLogin />
      </div>
    </AuthSplitLayout>
  )
}
