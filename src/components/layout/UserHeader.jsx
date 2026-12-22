import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import LoginButton from '../ui/LoginButton.jsx'
import LogoutButton from '../ui/LogoutButton.jsx'
import { PATH } from '../../constants/paths.js'

// 구직자 메뉴 목록
const MENUS = [
  { label: '실무 문제', to: PATH.PROBLEMS },
  { label: '연습 문제', to: PATH.PRACTICE },
  { label: '내 공간', to: PATH.HOME },
  { label: '마이페이지', to: PATH.MYPAGE },
]

// 메뉴 글자의 공통 모양. 지금 화면의 메뉴는 검은 밑줄이 붙는다. 기업 헤더와 같은 모양이다
const MENU_BASE = 'border-b-2 py-1.5 text-base font-bold'

// 구직자 화면 위쪽의 로고, 메뉴, 로그인·로그아웃. 높이와 너비는 기업 헤더와 같다
export default function UserHeader() {
  return (
    <header className="sticky top-0 z-30 h-18 bg-cream/80 backdrop-blur-md">
      <div className="mx-auto grid h-full max-w-300 grid-cols-[1fr_auto] items-center gap-6 px-5 md:grid-cols-[1fr_auto_1fr]">
        {/* 왼쪽: 로고. 누르면 메인으로 간다 */}
        <Link to={PATH.HOME} aria-label="Orot 메인" className="justify-self-start">
          <img src={logo} alt="" className="h-7.5 w-auto max-w-none" />
        </Link>

        {/* 가운데: 메뉴. 모바일에서는 숨기고 로고와 로그인·로그아웃만 보인다 */}
        <nav aria-label="주 메뉴" className="hidden gap-10 md:flex">
          {MENUS.map(({ label, to }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `${MENU_BASE} ${isActive ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* 오른쪽 끝: 임시 로그인·로그아웃. 알림·마이페이지 자리가 정해지면 함께 옮긴다 */}
        <div className="col-start-2 justify-self-end md:col-start-3">
          <LoginButton loginPath={PATH.LOGIN} />
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
