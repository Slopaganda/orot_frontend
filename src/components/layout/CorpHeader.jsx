import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/orot-logo.svg'
import { PATH } from '../../constants/paths.js'
import { useLogout } from '../../hooks/useAuth.js'

// 기업 메뉴 목록. to가 없는 메뉴는 화면이 아직 없어서 누를 수 없다
const MENUS = [
  { label: '문제 관리', to: PATH.CORP_PROBLEM },
  { label: '답안 검토', to: null },
  { label: '기업 정보', to: PATH.CORP_INFO },
]

// 메뉴 글자의 공통 모양. 지금 화면의 메뉴는 남색 밑줄이 붙는다
const MENU_BASE = 'border-b-2 py-1.5 text-base font-bold'

// 기업 화면 위쪽의 로고, 메뉴, 로그아웃
export default function CorpHeader() {
  // 로그아웃 요청. 성공하면 useLogout이 랜딩으로 새로 열어 준다
  const logout = useLogout()

  return (
    <header className="h-22">
      <div className="mx-auto grid h-full max-w-300 grid-cols-[1fr_auto] items-center gap-6 px-5 md:grid-cols-[1fr_auto_1fr]">
        {/* 왼쪽: 로고. 누르면 기업 홈으로 간다 */}
        <Link to={PATH.CORP_HOME} aria-label="Orot 기업 홈" className="justify-self-start">
          <img src={logo} alt="" className="h-7.5 w-auto max-w-none" />
        </Link>

        {/* 가운데: 메뉴. 모바일에서는 숨기고 로고와 로그아웃만 보인다 */}
        <nav aria-label="기업 메뉴" className="hidden gap-10 md:flex">
          {MENUS.map(({ label, to }) =>
            to ? (
              <NavLink
                key={label}
                to={to}
                end
                className={({ isActive }) =>
                  `${MENU_BASE} ${isActive ? 'border-corp-navy text-corp-navy' : 'border-transparent text-muted hover:text-ink'}`
                }
              >
                {label}
              </NavLink>
            ) : (
              // 화면이 아직 없는 메뉴: 눌러도 이동하지 않는다
              <span key={label} aria-disabled="true" className={`${MENU_BASE} cursor-default border-transparent text-corp-text-4`}>
                {label}
              </span>
            ),
          )}
        </nav>

        {/* 오른쪽: 로그아웃. 실패하면 안내가 버튼 왼쪽에 보인다 */}
        <div className="col-start-2 flex items-center gap-3 justify-self-end md:col-start-3">
          {logout.isError && (
            <p role="alert" className="break-keep text-right text-[13px] font-semibold text-error">
              로그아웃 하지 못했어요. 잠시 후 다시 시도해 주세요.
            </p>
          )}

          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className="inline-flex min-h-11 flex-none cursor-pointer items-center rounded-full bg-corp-navy px-6.5 text-[15px] font-extrabold text-surface hover:bg-corp-navy-hover disabled:cursor-default disabled:opacity-50"
          >
            {logout.isPending ? '로그아웃 중...' : '로그아웃'}
          </button>
        </div>
      </div>
    </header>
  )
}
