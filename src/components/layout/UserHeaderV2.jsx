import { useState } from 'react'
import { Equal, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import { PATH } from '../../constants/paths.js'
import useAuthStore from '../../stores/authStore.js'

// 메뉴 목록. 화면이 아직 없는 메뉴는 메인으로 보낸다 (UserHeader와 같은 규칙)
const MENUS = [
  { label: '기업 문제', to: PATH.PROBLEMS },
  { label: '연습 문제', to: PATH.PRACTICE },
  { label: '육각형', to: PATH.HOME },
  { label: '내 공간', to: PATH.HOME },
]

// 막대 안에서 누를 수 있는 것들의 공통 모양. 누르면 살짝 작아지고, 키보드로 고르면 노란 테두리가 보인다
const ITEM =
  'flex min-h-12 items-center rounded-[14px] text-base font-semibold tracking-[-0.01em] outline-duck transition ' +
  'active:scale-97 focus-visible:outline-2 focus-visible:-outline-offset-2'

// 구직자 헤더 버전 2. 위쪽 가운데 검은 막대 하나에 로고, 메뉴, 마이페이지(로그인 전에는 로그인)를 모은다
// 높이가 0이라 화면 위에 떠 있다. 쓰는 화면은 막대에 가리지 않게 위쪽을 100px 넘게 비워 둔다
export default function UserHeaderV2() {
  const loggedIn = useAuthStore((state) => state.role === 'USER')

  // 모바일에서 메뉴가 펼쳐져 있는지
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 h-0">
      <div className="absolute inset-x-4 top-4 flex items-center gap-0.5 rounded-[20px] bg-ink p-1.75 whitespace-nowrap text-cream shadow-xl shadow-ink/25 md:inset-x-auto md:top-5.5 md:left-1/2 md:w-max md:-translate-x-1/2">
        <Link to={PATH.HOME} aria-label="Orot 메인으로" className={`${ITEM} pr-5 pl-3.5`}>
          <img src={logo} alt="" className="h-10 w-auto max-w-none" />
        </Link>

        {/* 태블릿·PC: 막대 안에 메뉴를 늘어놓는다 */}
        <nav aria-label="주 메뉴" className="hidden gap-0.5 md:flex">
          {MENUS.map(({ label, to }) => (
            <Link key={label} to={to} className={`${ITEM} px-4.75 hover:bg-cream/15`}>
              {label}
            </Link>
          ))}
        </nav>

        {/* 모바일: 버튼을 누르면 막대 아래로 메뉴가 펼쳐진다 */}
        <button
          type="button"
          aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={menuOpen}
          aria-controls="user-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          className={`${ITEM} ml-auto cursor-pointer px-3 hover:bg-cream/15 md:hidden`}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Equal aria-hidden="true" />}
        </button>

        <Link
          to={loggedIn ? PATH.MYPAGE : PATH.LOGIN}
          className={`${ITEM} bg-duck px-4.75 font-bold text-ink outline-cream hover:brightness-105 md:ml-2.5`}
        >
          {loggedIn ? '마이페이지' : '로그인'}
        </Link>

        {menuOpen && (
          <nav
            id="user-menu"
            aria-label="주 메뉴"
            className="absolute inset-x-0 top-full mt-2 rounded-[20px] bg-ink p-2 shadow-xl shadow-ink/30 transition duration-180 ease-out starting:-translate-y-1.5 starting:opacity-0 md:hidden"
          >
            {MENUS.map(({ label, to }) => (
              <Link key={label} to={to} onClick={() => setMenuOpen(false)} className={`${ITEM} px-4.75 hover:bg-cream/15`}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  )
}
