import { Link } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import nebula from '../../assets/corp-home/nebula.webp'
import duckPoster from '../../assets/user-home/duck-poster.webp'
import { BACKDROP, USER_BACKDROP } from '../../constants/backdrop.js'
import { PATH } from '../../constants/paths.js'
import { SPACE_SHADE } from '../../pages/corp/main/utils/spaceColors.js'

// 화면 종류별 왼쪽 영역 모양. 구직자는 메인과 같은 밝은 배경에 오리, 기업은 메인과 같은 우주 배경, 관리자는 관리자 화면과 같은 배경이다
const VARIANTS = {
  user: { panel: 'text-ink', description: 'text-label', logo: '' },
  corp: { panel: 'bg-space text-space-ink', description: 'text-space-desc', logo: 'brightness-0 invert' },
  admin: { panel: 'text-ink', description: 'text-label', logo: '' },
}

// 로그인·회원가입 화면의 틀. 왼쪽에 그림과 문구, 오른쪽에 폼을 놓는다
// - title: 왼쪽의 큰 문구(줄바꿈은 \n), description: 그 아래 설명
// - variant: 'user'(구직자, 기본), 'corp'(기업), 'admin'(관리자). 왼쪽 그림과 글자 색이 달라진다
// - homePath: 왼쪽 위 로고를 눌렀을 때 갈 곳. 기본은 구직자 메인이다
// - isSignup: 회원가입 화면. 입력칸이 많아 폼을 460px로 넓힌다. 그 밖에는 400px이다
// - panelContent: 왼쪽 설명 아래에 더 놓을 내용(선택). 남는 높이를 채운다
// - children: 오른쪽에 들어갈 폼
export default function AuthSplitLayout({
  title,
  description,
  variant = 'user',
  homePath = PATH.HOME,
  isSignup = false,
  panelContent,
  children,
}) {
  const isCorp = variant === 'corp'
  const isUser = variant === 'user'
  const style = VARIANTS[variant]

  return (
    // --auth-top: 두 칸이 시작하는 높이. 창 높이 900px에서 200px이다. 모든 화면이 같아서 화면을 옮겨 다녀도 제목이 움직이지 않는다
    <div className="flex min-h-screen flex-wrap break-keep bg-surface font-sans text-ink [--auth-top:max(112px,calc(50vh-250px))]">
      {/* 왼쪽: 그림과 문구. 두 칸이 나란할 때는 창 높이로 고정해, 폼이 길어 스크롤해도 그림과 문구가 그대로다 */}
      <section
        className={`relative flex min-h-[280px] flex-[1_1_560px] flex-col overflow-hidden px-12 py-10 min-[1040px]:sticky min-[1040px]:top-0 min-[1040px]:h-screen min-[1040px]:self-start ${style.panel}`}
        style={isCorp ? undefined : { background: isUser ? USER_BACKDROP : BACKDROP }}
      >
        {/* 기업: 우주 배경과 왼쪽 그림자 */}
        {isCorp && (
          <>
            <img src={nebula} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden="true" className="absolute inset-0" style={{ background: SPACE_SHADE }} />
          </>
        )}

        <Link to={homePath} aria-label="Orot 메인" className="relative self-start">
          <img src={logo} alt="" className={`h-7.5 w-auto max-w-none ${style.logo}`} />
        </Link>

        {/* 제목. 두 칸이 나란할 때는 --auth-top에서 시작한다(위 여백 40 + 로고 30을 뺀다). 위아래로 쌓일 때는 로고 아래 190px */}
        <div className="relative mt-47.5 text-center min-[1040px]:mt-[calc(var(--auth-top)-70px)]">
          <p className="whitespace-pre-line text-[52px] font-extrabold leading-[1.12] tracking-[-0.045em]">{title}</p>
          <p className={`mt-4 font-medium ${style.description}`}>{description}</p>
        </div>

        {panelContent}

        {/* 구직자: 메인과 같은 오리. 남는 높이를 채우되 화면을 늘리지 않게 그림은 겹쳐 놓는다 */}
        {isUser && (
          <div className="relative mt-6 min-h-48 flex-1">
            <img
              src={duckPoster}
              alt=""
              className="absolute inset-x-0 -bottom-6 mx-auto h-full max-h-[520px] w-auto object-contain object-bottom"
            />
          </div>
        )}
      </section>

      {/* 오른쪽: 폼. 두 칸이 나란할 때는 왼쪽 제목과 같은 높이에서 시작한다. 폼 너비는 회원가입이 460px, 그 밖에는 400px이다 */}
      <main className="flex flex-[1_1_480px] items-center justify-center px-8 py-12 min-[1040px]:items-start min-[1040px]:pt-[var(--auth-top)]">
        <div className={`w-full ${isSignup ? 'max-w-[460px]' : 'max-w-[400px]'}`}>{children}</div>
      </main>
    </div>
  )
}
