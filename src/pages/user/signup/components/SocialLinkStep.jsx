import Button from '../../../../components/ui/Button.jsx'
import { useLinkSocial } from '../../../../hooks/useSocialSignup.js'
import { getSignupErrorMessage } from '../../../../utils/signupError.js'

// 같은 이메일의 기존 계정에 소셜 계정을 연결하는 단계. 연결하면 바로 로그인된다
export default function SocialLinkStep({ email, label }) {
  const link = useLinkSocial()

  return (
    <div>
      <div className="rounded-xl border border-line bg-canvas px-4 py-3.5">
        <p className="text-[12.5px] font-bold text-muted">연결할 오롯 계정</p>
        <p className="mt-1 break-all text-[15px] font-extrabold">{email}</p>
      </div>
      <p className="mt-3 text-[13px] leading-6 text-muted">
        연결하면 다음부터 {label}로 바로 로그인할 수 있어요. 지금까지 쓰던 로그인 방법과 풀이 기록은 그대로 남아요.
      </p>

      {link.isError && (
        <p role="alert" className="mt-3 text-[13px] text-error-ink">
          {getSignupErrorMessage(link.error)}
        </p>
      )}

      <Button onClick={() => link.mutate()} disabled={link.isPending} className="mt-6 w-full py-3.5">
        {link.isPending ? '연결하는 중...' : '연결하고 로그인'}
      </Button>
    </div>
  )
}
