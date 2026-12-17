import { Link, NavLink } from 'react-router-dom'
import LogoutButton from '../ui/LogoutButton.jsx'
import { PATH } from '../../constants/paths.js'

// 관리자 메뉴 목록
const MENUS = [
  { label: '기업 승인', to: PATH.ADMIN_COMPANIES },
  { label: 'AI 평가', to: PATH.ADMIN_EVALUATIONS },
  { label: '연습 문제', to: PATH.ADMIN_PRACTICE },
  { label: '회원·문제', to: PATH.ADMIN_MEMBERS },
  { label: '신고', to: PATH.ADMIN_REPORTS },
  { label: '통계', to: PATH.ADMIN_STATS },
]

// 관리자 화면 위쪽의 로고, 메뉴, 로그아웃
export default function AdminHeader() {
  return (
    <header className="sticky top-0 z-30 bg-surface/50 px-4.5 pt-4 pb-3 backdrop-blur-md md:px-6 md:pt-5.5 lg:px-8">
      <div className="mx-auto grid max-w-340 grid-cols-[1fr_auto] items-center gap-y-3 lg:grid-cols-[1fr_auto_1fr]">
        <Link to={PATH.ADMIN_HOME} className="flex items-center gap-2 justify-self-start text-lg font-extrabold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-black text-surface">
            O
          </span>
          OROT
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] text-surface">관리자</span>
        </Link>

        {/* 좁은 화면에서는 둘째 줄로 내려가고, 넘치면 옆으로 밀어서 본다 */}
        <nav
          aria-label="관리자 메뉴"
          className="col-span-2 row-start-2 flex max-w-full gap-0.5 justify-self-center overflow-x-auto rounded-full border border-surface bg-surface/60 p-1.25 shadow-md backdrop-blur-lg lg:col-span-1 lg:col-start-2 lg:row-start-1"
        >
          {MENUS.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex h-10 flex-none items-center justify-center whitespace-nowrap rounded-full px-4 text-sm lg:min-w-23 ${
                  isActive ? 'bg-surface font-extrabold text-ink shadow-sm' : 'font-semibold text-muted hover:text-ink'
                }`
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
