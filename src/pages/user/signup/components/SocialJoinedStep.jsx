import { Link } from 'react-router-dom'
import { getSocialLoginUrl } from '../../../../api/socialAuthAPI.js'
import Button from '../../../../components/ui/Button.jsx'
import { LOGIN_PATH } from '../../../../constants/role.js'
import { SOCIAL_PROVIDERS } from '../../../../constants/social.js'

// 이미 가입한 이메일일 때 원래 쓰던 로그인 방법을 보여 주는 단계
export default function SocialJoinedStep({ email, joined }) {
  const { role, hasPassword, providers } = joined
  const isUser = role === 'USER'
  const joinedProviders = SOCIAL_PROVIDERS.filter(({ id }) => providers.includes(id.toUpperCase()))

  return (
    <div>
      <div className="rounded-xl border border-line bg-canvas px-4 py-3.5">
        <p className="text-[12.5px] font-bold text-muted">가입한 이메일</p>
        <p className="mt-1 break-all text-[15px] font-extrabold">{email}</p>
      </div>

      {!isUser && (
        <p className="mt-3 text-[13px] leading-6 text-muted">
          개인 회원이 아닌 계정이라 간편 로그인을 쓸 수 없어요. 아래 로그인 화면을 이용해 주세요.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-2.5">
        {joinedProviders.map(({ id, label, icon }) => (
          <Button key={id} as="a" href={getSocialLoginUrl(id)} variant="outline" className="w-full gap-2 py-3.5">
            <img src={icon} alt="" className="h-5 w-5" />
            {label}로 로그인
          </Button>
        ))}
        {hasPassword && (
          <Button as={Link} to={LOGIN_PATH[role]} replace className="w-full py-3.5">
            {isUser ? '이메일과 비밀번호로 로그인' : '로그인 화면으로 가기'}
          </Button>
        )}
      </div>
    </div>
  )
}
