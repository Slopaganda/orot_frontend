import { Link, NavLink } from 'react-router-dom'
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


// 구직자 화면 위쪽의 로고, 메뉴, 로그아웃
export default function UserHeader() {
  return (
    <header className="sticky top-0 z-30 bg-surface/50 px-4.5 pt-4 pb-3 backdrop-blur-md md:px-6 md:pt-5.5 lg:px-8">
      <div className="mx-auto grid max-w-340 grid-cols-[1fr_auto_1fr] items-center">
        <Link to={PATH.HOME} className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-black text-surface">O</span>
          Orot
        </Link>

        {/* 모바일에서는 메뉴를 숨기고 로고만 보인다 */}
        <nav aria-label="주 메뉴" className="hidden gap-0.5 rounded-full border border-surface bg-surface/60 p-1.25 shadow-md backdrop-blur-lg md:flex">
          {MENUS.map(({ label, to }) => (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `flex h-9.5 items-center justify-center rounded-full px-3.25 text-[13.5px] lg:h-10 lg:min-w-23 lg:px-4 lg:text-sm ${
                  isActive ? 'bg-surface font-extrabold text-ink shadow-sm' : 'font-semibold text-muted hover:text-ink'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* 오른쪽 끝: 임시 로그인·로그아웃. 알림·마이페이지 자리가 정해지면 함께 옮긴다 */}
        <div className="col-start-3 flex items-center gap-2 justify-self-end">
          {/* 메뉴가 숨는 모바일에서도 마을에는 갈 수 있게 한다 */}
          <Link to={PATH.VILLAGE} className="px-2 py-2.5 text-[13.5px] font-semibold whitespace-nowrap text-muted hover:text-ink md:hidden">
            내 마을
          </Link>
          <LoginButton loginPath={PATH.LOGIN} />
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
