import { Link } from 'react-router-dom'
import { USER_BACKDROP } from '../../../constants/backdrop.js'
import { PATH } from '../../../constants/paths.js'
import { useDraftSubmissions } from '../../../hooks/useSubmission.js'
import useAuthStore from '../../../stores/authStore.js'
import SwimmingDuck from './components/SwimmingDuck.jsx'
import useNow from './hooks/useNow.js'
import { GUEST_HERO, getUserHero } from './utils/hero.js'

// 두 버튼의 공통 모양
const BUTTON =
  'flex min-h-11.5 items-center rounded-full border px-5.5 text-[14.5px] font-bold transition-transform active:scale-97 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

// 구직자 메인 (/). 로그인하지 않아도 볼 수 있다
// 위쪽에 안내 문구와 버튼 두 개, 아래쪽에 커서를 따라 헤엄치는 고무 오리가 있다
export default function UserMainPage() {
  const loggedIn = useAuthStore((state) => state.role === 'USER')

  // 쓰다 멈춘 기업 문제 풀이. 로그인한 구직자만 불러온다
  // - isPending: 처음 불러오는 중, isError: 실패. 다시 불러오기만 실패하면 data에 예전 목록이 남으므로 isError로 가른다
  const { data, isPending, isError } = useDraftSubmissions({ enabled: loggedIn })

  // 컴퓨터 시계가 틀려도 남은 시간이 맞도록 서버 시각으로 맞춘다
  const now = useNow() + (data?.serverOffset ?? 0)

  const { title, description, primary, secondary } = loggedIn ? getUserHero(isError ? undefined : data?.drafts, now) : GUEST_HERO

  return (
    // 오리가 글과 겹치지 않도록 화면이 낮아도 높이를 남겨 둔다
    // 여기에 relative를 두지 않는다. 배경, 오리, 물결이 본문 여백을 벗어나 UserLayout 전체를 채운다
    <div className="min-h-185 sm:min-h-199 md:min-h-191.5">
      {/* 메인만 쓰는 크림색 배경. 헤더 뒤까지 덮는다 */}
      <div aria-hidden="true" className="absolute inset-0" style={{ background: USER_BACKDROP }} />

      <section className="relative z-20 pt-9 text-center sm:pt-14.5 md:pt-9.5">
        <h1 className="text-[min(42px,10.7vw)] leading-[1.08] font-extrabold tracking-[-0.04em] sm:text-[72px]">
          {title[0]}
          <br />
          {title[1]}
        </h1>

        {/* 불러오는 동안 문구와 버튼이 바뀌어 보이지 않게 자리만 잡아 둔다 */}
        <div className={loggedIn && isPending ? 'invisible' : ''}>
          <p className="mx-auto mt-4 max-w-155 text-[15.5px] leading-[1.7] text-balance text-muted">{description}</p>
          <div className="mt-6.5 flex justify-center gap-2.5">
            <Link to={primary.to} state={{ from: PATH.HOME }} className={`${BUTTON} border-ink bg-ink text-surface`}>
              {primary.label}
            </Link>
            {/* to가 없으면 이동하지 않는 버튼으로 그린다 */}
            {secondary.to ? (
              <Link to={secondary.to} className={`${BUTTON} border-ink/20`}>
                {secondary.label}
              </Link>
            ) : (
              <button type="button" className={`${BUTTON} cursor-pointer border-ink/20`}>
                {secondary.label}
              </button>
            )}
          </div>
        </div>
      </section>

      <SwimmingDuck />
    </div>
  )
}
