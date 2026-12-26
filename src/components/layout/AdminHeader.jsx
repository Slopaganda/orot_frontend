import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import LogoutButton from '../ui/LogoutButton.jsx'
import { PATH } from '../../constants/paths.js'

// 관리자 메뉴 목록
const MENUS = [
  { label: '기업 승인', to: PATH.ADMIN_COMPANIES },
  { label: 'AI 평가', to: PATH.ADMIN_EVALUATIONS },
  { label: '연습 문제', to: PATH.ADMIN_PRACTICE },
  { label: '회원·문제관리', to: PATH.ADMIN_MEMBERS },
  { label: '신고', to: PATH.ADMIN_REPORTS },
  { label: '통계', to: PATH.ADMIN_STATS },
]

// 메뉴 글자의 공통 모양. 구직자·기업 헤더와 같다
const MENU_BASE = 'border-b-2 py-1.5 text-base font-bold'

// 관리자 화면 위쪽의 로고, 메뉴, 로그아웃
export default function AdminHeader() {
  return (
    <header className="relative z-30 lg:h-18">
      <div className="mx-auto grid max-w-340 grid-cols-[1fr_auto] grid-rows-[4.5rem_auto] items-center gap-x-6 px-4 md:px-6 lg:h-full lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-1 lg:px-8">
        <Link to={PATH.ADMIN_HOME} aria-label="Orot 관리자 홈" className="flex items-center gap-2 justify-self-start">
          <img src={logo} alt="" className="h-7.5 w-auto max-w-none" />
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-extrabold text-surface">관리자</span>
        </Link>

        {/* 좁은 화면에서는 둘째 줄로 내려가고, 넘치면 옆으로 밀어서 본다 */}
        <nav
          aria-label="관리자 메뉴"
          className="col-span-2 row-start-2 flex justify-between gap-2 overflow-x-auto pt-1 pb-2 whitespace-nowrap lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:gap-10 lg:pb-1"
        >
          {MENUS.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${MENU_BASE} ${isActive ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="col-start-2 row-start-1 justify-self-end lg:col-start-3">
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
