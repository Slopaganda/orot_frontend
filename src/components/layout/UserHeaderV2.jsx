import { useState } from 'react'
import { Equal, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import { PATH } from '../../constants/paths.js'
import { useLogout } from '../../hooks/useAuth.js'
import useAuthStore from '../../stores/authStore.js'

// 메뉴 목록. 화면이 아직 없는 메뉴는 메인으로 보낸다 (UserHeader와 같은 규칙)
const MENUS = [
  { label: '기업 문제', to: PATH.PROBLEMS },
  { label: '연습 문제', to: PATH.PRACTICE },
  { label: '육각형', to: PATH.HOME },
  { label: '내 공간', to: PATH.HOME },
]

// 누를 수 있는 것들의 공통 모양. 누르면 살짝 작아지고, 키보드로 고르면 테두리가 보인다
const ITEM =
  'flex min-h-11 items-center font-semibold tracking-[-0.01em] outline-ink transition active:scale-97 focus-visible:outline-2'

// 가운데 메뉴. 마우스를 올리면 노란 밑줄이 왼쪽부터 그어진다
const MENU =
  `${ITEM} relative rounded-lg text-base lg:text-[17px] ` +
  'after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.75 after:origin-left after:scale-x-0 after:rounded-full after:bg-duck after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100'

// 오른쪽 로그인·로그아웃 버튼
const AUTH_BUTTON = `${ITEM} rounded-full border px-5 text-[15px] focus-visible:outline-offset-2`

// 휴대폰에서 펼친 메뉴 한 줄
const SHEET_ITEM = `${ITEM} h-12.5 rounded-[14px] px-4 text-[17px] hover:bg-cream focus-visible:-outline-offset-2`

// 구직자 헤더 버전 2. 배경 없이 로고는 왼쪽, 메뉴는 가운데, 로그인·로그아웃은 오른쪽에 둔다
// 본문 위에 겹쳐 놓이고 스크롤하면 같이 올라간다. 쓰는 화면은 위쪽을 100px 넘게 비워 둔다
export default function UserHeaderV2() {
  const loggedIn = useAuthStore((state) => state.role === 'USER')

  // 마이페이지는 로그인했을 때만 메뉴 끝에 붙인다
  const menus = loggedIn ? [...MENUS, { label: '마이페이지', to: PATH.MYPAGE }] : MENUS

  // 모바일에서 메뉴가 펼쳐져 있는지
  const [menuOpen, setMenuOpen] = useState(false)

  // 로그아웃 요청. 성공하면 useLogout이 랜딩으로 새로 열어 준다
  const logout = useLogout()

  return (
    <header className="absolute inset-x-0 top-0 z-30 whitespace-nowrap">
      <div className="relative grid grid-cols-[1fr_auto] items-center px-4.5 py-3.5 md:grid-cols-[1fr_auto_1fr] md:px-6 md:py-6 lg:px-8">
        <Link to={PATH.HOME} aria-label="Orot 메인으로" className={`${ITEM} justify-self-start rounded-lg focus-visible:outline-offset-4`}>
          <img src={logo} alt="" className="h-10.5 w-auto max-w-none md:h-12" />
        </Link>

        {/* 태블릿·PC: 가운데에 메뉴를 늘어놓는다 */}
        <nav aria-label="주 메뉴" className="hidden gap-6 md:flex lg:gap-10">
          {menus.map(({ label, to }) => (
            <Link key={label} to={to} className={MENU}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 justify-self-end">
          {loggedIn ? (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                logout.mutate()
              }}
              disabled={logout.isPending}
              className={`${AUTH_BUTTON} cursor-pointer border-ink/20 hover:border-ink/45 disabled:cursor-default disabled:opacity-50`}
            >
              {logout.isPending ? '로그아웃 중...' : '로그아웃'}
            </button>
          ) : (
            <Link to={PATH.LOGIN} className={`${AUTH_BUTTON} border-duck bg-duck hover:brightness-105`}>
              로그인
            </Link>
          )}

          {/* 모바일: 버튼을 누르면 헤더 아래로 메뉴가 펼쳐진다 */}
          <button
            type="button"
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={menuOpen}
            aria-controls="user-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className={`${ITEM} -mr-2 cursor-pointer rounded-full px-2.5 md:hidden`}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Equal aria-hidden="true" />}
          </button>
        </div>

        {/* 로그아웃에 실패했을 때. 버튼 아래에 띄우고, 메뉴를 펼치면 가리지 않게 숨긴다 */}
        {logout.isError && !menuOpen && (
          <p role="alert" className="absolute top-full right-4.5 z-10 rounded-[14px] bg-surface px-4 py-2.5 text-[13px] text-error shadow-lg shadow-ink/10 md:right-6 lg:right-8">
            로그아웃 하지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        )}

        {menuOpen && (
          <nav
            id="user-menu"
            aria-label="주 메뉴"
            className="absolute inset-x-4 top-full rounded-[20px] bg-surface p-2 shadow-xl shadow-ink/15 transition duration-180 ease-out starting:-translate-y-1.5 starting:opacity-0 md:hidden"
          >
            {menus.map(({ label, to }) => (
              <Link key={label} to={to} onClick={() => setMenuOpen(false)} className={SHEET_ITEM}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  )
}
