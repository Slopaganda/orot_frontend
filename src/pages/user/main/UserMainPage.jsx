import { Link } from 'react-router-dom'
import UserHeaderV2 from '../../../components/layout/UserHeaderV2.jsx'
import { useDraftSubmissions } from '../../../hooks/useSubmission.js'
import useAuthStore from '../../../stores/authStore.js'
import SwimmingDuck from './components/SwimmingDuck.jsx'
import { GUEST_HERO, getUserHero } from './utils/hero.js'

// 두 버튼의 공통 모양
const BUTTON =
  'flex min-h-11.5 items-center rounded-full border px-5.5 text-[14.5px] font-bold transition-transform active:scale-97 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

// 구직자 메인 (/main). 로그인하지 않아도 볼 수 있다
// 위쪽에 안내 문구와 버튼 두 개, 아래쪽에 커서를 따라 헤엄치는 고무 오리가 있다
export default function UserMainPage() {
  const loggedIn = useAuthStore((state) => state.role === 'USER')

  // 쓰다 멈춘 기업 문제 풀이. 로그인한 구직자만 불러온다
  // - isPending: 처음 불러오는 중, dataUpdatedAt: 받은 시각(ms). 실패하면 drafts가 undefined라 불러오지 못했다고 알린다
  const { data: drafts, isPending, dataUpdatedAt } = useDraftSubmissions({ enabled: loggedIn })

  const { title, description, primary, secondary } = loggedIn ? getUserHero(drafts, dataUpdatedAt) : GUEST_HERO

  return (
    // overflow-clip: 넘친 물결은 자르면서 헤더의 sticky는 살려 둔다 (hidden이면 헤더가 안 따라온다)
    <div className="relative overflow-clip bg-cream font-sans break-keep text-ink">
      <UserHeaderV2 />

      {/* 오리가 글과 겹치지 않도록 화면이 낮아도 높이를 남겨 둔다 */}
      <main className="relative h-[max(100svh,844px)] sm:h-[max(100svh,900px)]">
        <section className="relative z-20 px-5 pt-31 text-center sm:pt-36.5">
          <h1 className="text-[min(42px,10.7vw)] leading-[1.08] font-extrabold tracking-[-0.04em] sm:text-[72px]">
            {title[0]}
            <br />
            {title[1]}
          </h1>

          {/* 불러오는 동안 문구와 버튼이 바뀌어 보이지 않게 자리만 잡아 둔다 */}
          <div className={loggedIn && isPending ? 'invisible' : ''}>
            <p className="mx-auto mt-4 max-w-155 text-[15.5px] leading-[1.7] text-balance text-muted">{description}</p>
            <div className="mt-6.5 flex justify-center gap-2.5">
              <Link to={primary.to} className={`${BUTTON} border-ink bg-ink text-surface`}>
                {primary.label}
              </Link>
              <Link to={secondary.to} className={`${BUTTON} border-ink/20`}>
                {secondary.label}
              </Link>
            </div>
          </div>
        </section>

        <SwimmingDuck />

        <p className="absolute right-10 bottom-10 hidden text-right text-xs leading-[1.7] text-muted sm:block">
          러버덕 디버깅
          <br />
          막히면 오리에게 설명해 보세요
        </p>
      </main>
    </div>
  )
}
