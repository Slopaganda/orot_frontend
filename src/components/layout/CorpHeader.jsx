import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import { PATH } from '../../constants/paths.js'
import LogoutButton from '../ui/LogoutButton.jsx'

// 기업 메뉴 목록. end가 false면 아래 주소(상세 화면)에서도 메뉴가 켜진다
const MENUS = [
  { label: '문제 관리', to: PATH.CORP_PROBLEM, end: false },
  { label: '답안 검토', to: PATH.CORP_ANSWER, end: false },
  { label: '관심 풀이', to: PATH.CORP_FAVORITE, end: false },
  { label: '포지션 제안', to: PATH.CORP_TALENT, end: false },
  { label: '기업 관리', to: PATH.CORP_INFO, end: true },
]

// 메뉴 글자의 공통 모양. 지금 화면의 메뉴는 남색 밑줄이 붙는다
const MENU_BASE = 'border-b-2 py-1.5 text-base font-bold'

// 기업 화면 위쪽의 로고, 메뉴, 로그아웃
// - overlay: 켜면 공간을 차지하지 않고 화면 맨 위에 투명하게 올라탄다. 로고와 메뉴는 밝은색이 된다 (기업 홈에서만 쓴다)
export default function CorpHeader({ overlay = false }) {
  // 메뉴 글자 색. 선택된 메뉴와 나머지 메뉴
  const activeClass = overlay ? 'border-white text-white' : 'border-corp-navy text-corp-navy'
  const idleClass = overlay
    ? 'border-transparent text-white/70 hover:text-white'
    : 'border-transparent text-muted hover:text-ink'

  return (
    <header className={overlay ? 'absolute inset-x-0 top-0 z-20 h-18' : 'h-18'}>
      <div className="mx-auto grid h-full max-w-340 grid-cols-[1fr_auto] items-center gap-6 px-4 md:px-6 lg:px-8 md:grid-cols-[1fr_auto_1fr]">
        {/* 왼쪽: 로고. 누르면 기업 홈으로 간다 */}
        <Link to={PATH.CORP_HOME} aria-label="Orot 기업 홈" className="justify-self-start">
          <img src={logo} alt="" className={`h-7.5 w-auto max-w-none ${overlay ? 'brightness-0 invert' : ''}`} />
        </Link>

        {/* 가운데: 메뉴. 모바일에서는 숨기고 로고와 로그아웃만 보인다 */}
        <nav aria-label="기업 메뉴" className="hidden gap-10 md:flex">
          {MENUS.map(({ label, to, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) => `${MENU_BASE} ${isActive ? activeClass : idleClass}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* 오른쪽: 로그아웃. 실패하면 안내가 버튼 아래에 보인다 */}
        <div className="col-start-2 justify-self-end md:col-start-3">
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
