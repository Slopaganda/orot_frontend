import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import ChatbotLauncher from '../chatbot/ChatbotLauncher.jsx'
import LoginButton from '../ui/LoginButton.jsx'
import LogoutButton from '../ui/LogoutButton.jsx'
import { PATH } from '../../constants/paths.js'

// 구직자 메뉴 목록
const MENUS = [
  { label: '실무 문제', to: PATH.PROBLEMS },
  { label: '연습 문제', to: PATH.PRACTICE },
  { label: '내 마을', to: PATH.VILLAGE },
  { label: '마이페이지', to: PATH.MYPAGE },
]

// 메뉴 글자의 공통 모양. 지금 화면의 메뉴는 남색 밑줄이 붙는다. 기업 헤더와 같은 모양이다
const MENU_BASE = 'border-b-2 py-1.5 text-base font-bold'

// 구직자 화면 위쪽의 로고, 메뉴, 로그인·로그아웃. 높이, 여백, 메뉴 모양은 기업 헤더와 같고, 너비만 더 넓다
// relative z-30: 구직자 메인의 배경(absolute)이 헤더를 덮지 않게 한다
export default function UserHeader() {
  return (
    <header className="relative z-30 md:h-18">
      <div className="mx-auto grid max-w-340 grid-cols-[1fr_auto] grid-rows-[4.5rem_auto] items-center gap-x-6 px-4 md:h-full md:grid-cols-[1fr_auto_1fr] md:grid-rows-1 md:px-6 lg:px-8">
        {/* 왼쪽: 로고. 누르면 메인으로 간다 */}
        <Link to={PATH.HOME} aria-label="Orot 메인" className="justify-self-start">
          <img src={logo} alt="" className="h-7.5 w-auto max-w-none" />
        </Link>

        {/* 가운데: 메뉴. 모바일에서는 로고 아랫줄에 한 줄로 편다 */}
        <nav aria-label="주 메뉴" className="col-span-2 row-start-2 flex justify-between pb-2 whitespace-nowrap md:col-span-1 md:col-start-2 md:row-start-1 md:gap-10 md:pb-0">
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
        <div className="col-start-2 row-start-1 flex items-center gap-2 justify-self-end md:col-start-3">
          <LoginButton loginPath={PATH.LOGIN} />
          <ChatbotLauncher />
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
