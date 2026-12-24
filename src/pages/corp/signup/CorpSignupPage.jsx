import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import EmailVerifyStep from '../../../components/ui/auth/EmailVerifyStep.jsx'
import SignupProgress from '../../../components/ui/auth/SignupProgress.jsx'
import SignupDoneDialog from '../../../components/ui/auth/SignupDoneDialog.jsx'
import { PATH } from '../../../constants/paths.js'
import { HOME_PATH } from '../../../constants/role.js'
import useAuthStore from '../../../stores/authStore.js'
import { useSignupCompany, useVerifyBusiness } from '../../../hooks/useSignup.js'
import CorpAccountStep from './components/CorpAccountStep.jsx'
import CorpInfoStep from './components/CorpInfoStep.jsx'

const STEPS = ['이메일 인증', '기업 정보 입력', '계정 설정']

// 기업 회원가입. 단계가 바뀌어도 입력과 확인 결과를 유지한다.
export default function CorpSignupPage() {
  const role = useAuthStore((state) => state.role)
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [emailToken, setEmailToken] = useState(null)
  const [business, setBusiness] = useState({
    companyName: '',
    businessNumber: '',
    representativeName: '',
    openingDate: '',
  })
  const verification = useVerifyBusiness()
  const signup = useSignupCompany()

  const businessPayload = {
    ...business,
    email,
    emailToken,
    companyName: business.companyName.trim(),
    representativeName: business.representativeName.trim(),
  }
  const isVerified = verification.isSuccess
    && Object.entries(businessPayload).every(([key, value]) => verification.variables?.[key] === value)
  const isBusy = verification.isPending || signup.isPending

  const resetVerification = () => {
    verification.reset()
    signup.reset()
  }

  const handleBusinessChange = (field, value) => {
    setBusiness((previous) => ({ ...previous, [field]: value }))
    resetVerification()
  }

  const handleVerifyBusiness = () => {
    signup.reset()
    verification.mutate(businessPayload)
  }

  const handleSignup = (password) => {
    if (!isVerified || isBusy) return
    signup.mutate({ ...businessPayload, password }, {
      onError: (error) => {
        const code = error.response?.data?.code
        if (code === 'DUPLICATE_BUSINESS_NUMBER' || code?.startsWith('BUSINESS_')) {
          verification.reset()
          setStep(2)
        }
      },
    })
  }

  // 가입 후 자동 로그인했거나 이미 로그인한 사람은 역할에 맞는 화면으로 보낸다
  if (role) return <Navigate to={HOME_PATH[role] ?? PATH.HOME} replace />

  const handleEmailExpired = () => {
    setEmailToken(null)
    resetVerification()
    setStep(1)
  }

  return (
    <AuthSplitLayout
      title={'풀이로\n인재를 만나요'}
      description="우리 팀이 겪은 문제를 내고, 스펙 대신 풀이를 보고 먼저 연락하세요."
      variant="corp"
      homePath={PATH.CORP_HOME}
    >
      <div className={`w-full ${step === 1 ? 'max-w-[460px]' : 'max-w-[520px]'}`}>
        <h1 className="text-2xl font-extrabold tracking-tight">기업 회원가입</h1>
        <p className="mb-5 mt-1.5 text-[13.5px] text-muted">
          회사 이메일과 사업자 정보를 확인하고 계정을 만들어 주세요.
        </p>

        <SignupProgress steps={STEPS} current={step} />

        {step === 1 && (
          <EmailVerifyStep
            emailLabel="회사 이메일"
            email={email}
            onEmailChange={(value) => {
              setEmail(value)
              resetVerification()
            }}
            emailToken={emailToken}
            onVerified={(token) => {
              setEmailToken(token)
              resetVerification()
            }}
            onNext={() => { if (emailToken) setStep(2) }}
          />
        )}

        {/* 이전 단계에 다녀와도 입력이 남도록 지우지 않고 숨긴다 */}
        <div hidden={step !== 2}>
          <CorpInfoStep
            business={business}
            onChange={handleBusinessChange}
            onVerify={handleVerifyBusiness}
            isVerified={isVerified}
            isVerifying={verification.isPending}
            isBusy={isBusy}
            error={verification.error ?? signup.error}
            onBack={() => setStep(1)}
            onNext={() => { if (isVerified) setStep(3) }}
            onEmailExpired={handleEmailExpired}
          />
        </div>

        <div hidden={step !== 3}>
          <CorpAccountStep
            business={businessPayload}
            isVerified={isVerified}
            isBusy={isBusy}
            isSubmitting={signup.isPending}
            error={signup.error}
            onBack={() => setStep(2)}
            onSubmit={handleSignup}
            onEmailExpired={handleEmailExpired}
          />
        </div>

        {signup.isSuccess && <SignupDoneDialog auth={signup.data} loginPath={PATH.CORP_LOGIN} />}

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
