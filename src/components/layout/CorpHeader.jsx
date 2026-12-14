import { Link, NavLink } from 'react-router-dom'
import LogoutButton from '../ui/LogoutButton.jsx'

// 기업 메뉴 목록
const MENUS = [
  { label: '대시보드', to: '/corp/dashboard' },
  { label: '문제 출제', to: '/corp/problem/new' },
  { label: '기업 정보', to: '/corp/info' },
]

// 기업 화면 위쪽의 로고, 메뉴, 로그아웃
// 화면을 내려도 위에 붙어 있고, 글이 뒤로 비쳐 겹쳐 보이지 않게 배경을 흐리게 깐다
export default function CorpHeader() {
  return (
    <header className="sticky top-0 z-30 bg-surface/50 px-4.5 pt-4 pb-3 backdrop-blur-md md:px-6 md:pt-5.5 lg:px-8">
      <div className="mx-auto grid max-w-340 grid-cols-[1fr_auto_1fr] items-center">
        <Link to="/corp/dashboard" className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-black text-surface">O</span>
          Orot
        </Link>

        {/* 모바일에서는 메뉴를 숨기고 로고와 로그아웃만 보인다 */}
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

        {/* 오른쪽 끝: 임시 로그아웃. 알림·마이페이지 자리가 정해지면 함께 옮긴다 */}
        <div className="col-start-3 justify-self-end">
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
