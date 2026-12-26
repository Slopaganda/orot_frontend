import { Link, Navigate } from 'react-router-dom'
import AuthSplitLayout from '../../../components/layout/AuthSplitLayout.jsx'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { HOME_PATH } from '../../../constants/role.js'
import { getSocialLabel } from '../../../constants/social.js'
import { useSocialSignup } from '../../../hooks/useSocialSignup.js'
import useAuthStore from '../../../stores/authStore.js'
import SocialEmailStep from './components/SocialEmailStep.jsx'
import SocialInfoStep from './components/SocialInfoStep.jsx'
import SocialJoinedStep from './components/SocialJoinedStep.jsx'

// 서버가 알려 준 다음 단계별 제목, 설명, 내용
const STEPS = {
  VERIFY_EMAIL: {
    title: (label) => `${label}로 가입하기`,
    description: '본인 이메일이 맞는지 인증번호로 한 번 확인할게요.',
    Content: SocialEmailStep,
  },
  SIGNUP: {
    title: (label) => `${label}로 가입하기`,
    description: '비밀번호 없이, 닉네임만 정하면 바로 시작할 수 있어요.',
    Content: SocialInfoStep,
  },
  ALREADY_JOINED: {
    title: () => '이미 가입한 이메일이에요',
    description: '새로 가입하지 않고, 원래 쓰던 방법으로 로그인해 주세요.',
    Content: SocialJoinedStep,
  },
}

// 처음 간편 로그인한 구직자의 가입 화면. 서비스 로그인을 마치면 백엔드가 이 화면으로 보낸다
export default function SocialSignupPage() {
  const role = useAuthStore((state) => state.role)
  const { data, isPending, isError, error, refetch } = useSocialSignup()

  // 가입이 끝났거나 이미 로그인한 사람은 역할에 맞는 화면으로 보낸다
  if (role) return <Navigate to={HOME_PATH[role] ?? PATH.HOME} replace />

  const isExpired = error?.response?.data?.code === 'SOCIAL_SIGNUP_EXPIRED'
  const label = getSocialLabel(data?.provider)
  const step = STEPS[data?.nextStep]

  const renderContent = () => {
    if (isPending) return <Message>가입 정보를 불러오는 중이에요.</Message>

    if (isExpired) {
      return (
        <Message>
          <p>가입할 수 있는 시간이 지났어요. 로그인 화면에서 다시 시작해 주세요.</p>
          <Button as={Link} to={PATH.LOGIN} replace>
            로그인 화면으로 가기
          </Button>
        </Message>
      )
    }

    if (isError && !data) {
      return (
        <Message>
          <p>가입 정보를 불러오지 못했어요.</p>
          <Button variant="outline" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        </Message>
      )
    }

    return (
      <>
        <h1 className="text-2xl font-extrabold tracking-tight">{step.title(label)}</h1>
        <p className="mb-6 mt-1.5 text-[13.5px] text-muted">{step.description}</p>

        <step.Content email={data.email} joined={data.joined} />

        {!data.joined && (
          <p className="mt-4 text-center text-[12.5px] text-muted">
            다른 방법으로 로그인할까요?{' '}
            <Link to={PATH.LOGIN} className="font-extrabold text-ink">
              로그인
            </Link>
          </p>
        )}
      </>
    )
  }

  return (
    <AuthSplitLayout
      isSignup
      title={'오롯이\n당신의 실력으로'}
      description="이름·학교·나이 말고, 직접 푼 실무 문제로 보여 주세요."
    >
      {renderContent()}
    </AuthSplitLayout>
  )
}
