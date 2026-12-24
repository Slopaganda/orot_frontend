import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import EmailVerifyStep from '../../../components/ui/auth/EmailVerifyStep.jsx'
import SignupProgress from '../../../components/ui/auth/SignupProgress.jsx'
import { PATH } from '../../../constants/paths.js'
import { HOME_PATH } from '../../../constants/role.js'
import useAuthStore from '../../../stores/authStore.js'
import CorpInfoStep from './components/CorpInfoStep.jsx'

const STEPS = ['이메일 인증', '기업 정보 입력']

// 기업 회원가입. 1단계 회사 이메일 인증, 2단계 기업 정보 입력을 한 페이지에서 상태로 오간다
export default function CorpSignupPage() {
  const role = useAuthStore((state) => state.role)
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [emailToken, setEmailToken] = useState(null)

  // 가입 후 자동 로그인했거나 이미 로그인한 사람은 역할에 맞는 화면으로 보낸다
  if (role) return <Navigate to={HOME_PATH[role] ?? PATH.HOME} replace />

  const handleEmailExpired = () => {
    setEmailToken(null)
    setStep(1)
  }

  return (
    <AuthSplitLayout
      title={'풀이로\n인재를 만나요'}
      description="우리 팀이 겪은 문제를 내고, 스펙 대신 풀이를 보고 먼저 연락하세요."
      variant="corp"
      homePath={PATH.CORP_HOME}
    >
      <div className={`w-full ${step === 1 ? 'max-w-[460px]' : 'max-w-[480px]'}`}>
        <h1 className="text-2xl font-extrabold tracking-tight">기업 회원가입</h1>
        <p className="mb-5 mt-1.5 text-[13.5px] text-muted">
          회사 이메일로 시작해요. 가입 후 기업 인증을 마치면 문제를 낼 수 있어요.
        </p>

        <SignupProgress steps={STEPS} current={step} />

        {step === 1 && (
          <EmailVerifyStep
            emailLabel="회사 이메일"
            email={email}
            onEmailChange={setEmail}
            emailToken={emailToken}
            onVerified={setEmailToken}
            onNext={() => setStep(2)}
          />
        )}

        {/* 1단계에 다녀와도 입력이 남도록 지우지 않고 숨긴다 */}
        <div hidden={step !== 2}>
          <CorpInfoStep
            email={email}
            emailToken={emailToken}
            onBack={() => setStep(1)}
            onEmailExpired={handleEmailExpired}
          />
        </div>

        <p className="mt-4 text-center text-[12.5px] text-muted">
          이미 계정이 있나요?{' '}
          <Link to={PATH.CORP_LOGIN} className="font-extrabold text-ink">
            기업 로그인
          </Link>
          {' · '}
          <Link to={PATH.SIGNUP} className="font-extrabold text-ink">
            개인 회원가입
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  )
}
