import { Link, useLocation } from 'react-router-dom'
import LogoutButton from '../../../../components/ui/LogoutButton.jsx'
import useAuthStore from '../../../../stores/authStore.js'

// 위쪽 메뉴. 연습 기록 화면(/practice/submissions...)이면 '내 연습 기록', 나머지는 '연습 문제'에 밑줄을 친다
const MENUS = [
  { to: '/practice', label: '연습 문제', isActive: (path) => !path.startsWith('/practice/submissions') },
  { to: '/practice/submissions', label: '내 연습 기록', isActive: (path) => path.startsWith('/practice/submissions') },
]

// 연습 문제 화면들의 틀. 위쪽 머리 줄(로고·메뉴·로그아웃)과 가운데 본문 자리
// 공통 AppHeader가 생기면 머리 줄을 그것으로 바꾼다
// - children: 본문
export default function PracticeLayout({ children }) {
  const { pathname } = useLocation()
  const role = useAuthStore((state) => state.role)

  return (
    <div className="min-h-screen bg-canvas text-ink break-keep">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center gap-7 px-8">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-full bg-ink text-xs font-black text-surface"
            >
              O
            </span>
            Orot
          </Link>

          <nav aria-label="연습 문제 메뉴" className="flex gap-1">
            {MENUS.map(({ to, label, isActive }) => {
              const active = isActive(pathname)
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex min-h-16 items-center px-3 text-[15px] ${
                    active
                      ? 'font-extrabold text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-ink'
                      : 'font-semibold text-muted hover:text-ink'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto">
            {role ? (
              <LogoutButton />
            ) : (
              <Link
                to="/login"
                className="inline-flex min-h-9 items-center rounded-[9px] bg-ink px-3 text-[13px] font-bold text-surface"
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-8 pb-16 pt-8">{children}</main>
    </div>
  )
}
