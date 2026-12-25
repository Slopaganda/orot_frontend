import { useSearchParams } from 'react-router-dom'
import { getSocialLoginUrl } from '../../../../api/socialAuthAPI.js'
import { SOCIAL_PROVIDERS } from '../../../../constants/social.js'

// 로그인 화면 아래의 간편 로그인 아이콘 줄. 실패하면 백엔드가 주소에 socialError를 붙여 돌려보낸다
export default function SocialLogin() {
  const [searchParams] = useSearchParams()
  const errorCode = searchParams.get('socialError')

  return (
    <section aria-labelledby="social-login-title" className="mt-8">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        <h2 id="social-login-title" className="text-[13px] font-bold text-muted">
          간편 로그인
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>

      {errorCode && (
        <p role="alert" className="mt-3 text-center text-[13px] text-error-ink">
          {errorCode === 'INACTIVE_MEMBER'
            ? '탈퇴했거나 비활성화된 계정은 로그인할 수 없어요.'
            : '간편 로그인을 마치지 못했어요. 다시 시도해 주세요.'}
        </p>
      )}

      <ul className="mt-4 flex justify-center gap-6">
        {SOCIAL_PROVIDERS.map(({ id, label, icon }) => (
          <li key={id}>
            <a
              href={getSocialLoginUrl(id)}
              aria-label={`${label}로 로그인`}
              className="flex flex-col items-center gap-1.5 text-[12.5px] font-semibold text-muted hover:text-ink"
            >
              <img src={icon} alt="" className="h-12 w-12" />
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
