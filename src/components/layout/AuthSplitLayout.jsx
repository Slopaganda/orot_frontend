import { Link } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import nebula from '../../assets/corp-home/nebula.webp'
import duckPoster from '../../assets/user-home/duck-poster.webp'
import { USER_BACKDROP } from '../../constants/backdrop.js'
import { PATH } from '../../constants/paths.js'
import { SPACE_SHADE } from '../../pages/corp/main/utils/spaceColors.js'

// 화면 종류별 왼쪽 영역 모양. 구직자는 메인과 같은 밝은 배경에 오리, 기업은 메인과 같은 우주 배경이다
const VARIANTS = {
  user: { panel: 'text-ink', description: 'text-label', logo: '' },
  corp: { panel: 'bg-space text-space-ink', description: 'text-space-desc', logo: 'brightness-0 invert' },
}

// 로그인·회원가입 화면의 틀. 왼쪽에 그림과 문구, 오른쪽에 폼을 놓는다
// - title: 왼쪽의 큰 문구(줄바꿈은 \n), description: 그 아래 설명
// - variant: 'user'(구직자, 기본) 또는 'corp'(기업). 왼쪽 그림과 글자 색이 달라진다
// - homePath: 왼쪽 위 로고를 눌렀을 때 갈 곳. 기본은 구직자 메인이다
// - children: 오른쪽에 들어갈 폼
export default function AuthSplitLayout({ title, description, variant = 'user', homePath = PATH.HOME, children }) {
  const isCorp = variant === 'corp'
  const style = VARIANTS[variant]

  return (
    <div className="flex min-h-screen flex-wrap break-keep bg-surface font-sans text-ink">
      {/* 왼쪽: 그림과 문구 */}
      <section
        className={`relative flex min-h-[280px] flex-[1_1_560px] flex-col overflow-hidden px-12 py-10 ${style.panel}`}
        style={isCorp ? undefined : { background: USER_BACKDROP }}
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

        {/* 제목은 구직자·기업 모두 위에서 260px 지점에서 시작한다(위 여백 40 + 로고 30 + 이 간격 190) */}
        <div className="relative mt-47.5 text-center">
          <p className="whitespace-pre-line text-[52px] font-extrabold leading-[1.12] tracking-[-0.045em]">{title}</p>
          <p className={`mt-4 font-medium ${style.description}`}>{description}</p>
        </div>

        {/* 구직자: 메인과 같은 오리. 남는 높이를 채우되 화면을 늘리지 않게 그림은 겹쳐 놓는다 */}
        {!isCorp && (
          <div className="relative mt-6 min-h-48 flex-1">
            <img
              src={duckPoster}
              alt=""
              className="absolute inset-x-0 -bottom-6 mx-auto h-full max-h-[520px] w-auto object-contain object-bottom"
            />
          </div>
        )}
      </section>

      {/* 오른쪽: 폼. 두 칸이 나란할 때는 왼쪽 제목과 같은 높이(위에서 260px)에서 시작한다 */}
      <main className="flex flex-[1_1_480px] items-center justify-center px-8 py-12 min-[1040px]:items-start min-[1040px]:pt-65">
        {children}
      </main>
    </div>
  )
}
