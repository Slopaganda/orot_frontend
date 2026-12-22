import { lazy, Suspense } from 'react'
import CorpHeader from '../../../components/layout/CorpHeader.jsx'
import { TITLE_SHADOW } from './utils/spaceColors.js'

// 3D 라이브러리가 커서 기업 홈에 들어올 때만 내려받는다. 받는 동안은 어두운 바탕만 보인다
const StarSpace = lazy(() => import('./components/StarSpace.jsx'))

// 기업 홈. 공통 헤더 아래를 우주 배경과 소개 문구로 가득 채운다
export default function CorpMainPage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-corp-canvas break-keep text-ink">
      <CorpHeader />

      <main className="relative min-h-0 flex-1 overflow-hidden bg-space text-space-ink">
        <Suspense fallback={null}>
          <StarSpace />
        </Suspense>

        <section className="pointer-events-none relative z-10 mx-auto flex h-full max-w-300 items-start px-5 pt-[clamp(44px,9vh,96px)] sm:items-center sm:pt-0 sm:pb-[5vh]">
          <div className="transition duration-1000 starting:translate-y-3 starting:opacity-0 sm:max-w-[59%]">
            <p className="mb-5 text-[11px] tracking-[0.29em] whitespace-nowrap text-space-eyebrow sm:mb-[clamp(22px,3vh,32px)] sm:text-[clamp(12px,1.17vw,20px)] sm:tracking-[0.38em]">
              DISCOVER YOUR STARS
            </p>
            <h1
              className="text-[clamp(31px,7.5vw,46px)] leading-[1.29] font-[780] tracking-[-0.045em] sm:text-[clamp(33px,4.08vw,76px)]"
              style={{ textShadow: TITLE_SHADOW }}
            >
              빛나는 인재를
              <br />
              찾는 것을 도와드려요.
            </h1>
            <p className="mt-3.5 max-w-[82%] text-sm leading-[1.6] tracking-[-0.04em] text-space-desc sm:mt-[clamp(20px,2.8vh,32px)] sm:max-w-none sm:text-[clamp(15px,1.36vw,24px)]">
              이력서 너머, 아직 발견되지 않은 가능성을 만나보세요.
            </p>
          </div>
        </section>

        <p className="pointer-events-none absolute bottom-[calc(2.5vh+52px)] left-1/2 z-10 -translate-x-1/2 text-[8px] tracking-[0.3em] whitespace-nowrap text-space-caption sm:bottom-[5.1%] sm:text-[clamp(9px,0.93vw,15px)] sm:tracking-[0.44em]">
          EVERY TALENT IS A STAR.
        </p>
      </main>
    </div>
  )
}
