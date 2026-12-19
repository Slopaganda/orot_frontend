import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'
import BannerCards from './BannerCards.jsx'

// 문제 관리 화면 맨 위의 남색 배너. 새 문제를 쓰러 가는 버튼이 있다
export default function ProblemBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-corp-navy-hover bg-corp-navy text-surface">
      {/* 배경 장식: 천천히 깜빡이는 빛 번짐 3개와 작은 점 3개 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <i className="absolute -top-22 right-30 size-85 animate-[pulse_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-blue-ink)_60%,transparent),transparent)] motion-reduce:animate-none" />
        <i className="absolute -right-15 -bottom-30 size-75 animate-[pulse_6s_ease-in-out_1.5s_infinite] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-blue-ink)_50%,transparent),transparent)] motion-reduce:animate-none" />
        <i className="absolute right-90 -bottom-15 size-50 animate-[pulse_6s_ease-in-out_3s_infinite] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-corp-navy-hover)_90%,transparent),transparent)] motion-reduce:animate-none" />
        <i className="absolute top-10 right-107.5 size-1.75 rounded-full bg-blue-line opacity-60" />
        <i className="absolute top-7.5 right-17.5 size-1.25 rounded-full bg-blue-line opacity-70" />
        <i className="absolute right-62.5 bottom-6.5 size-1.5 rounded-full bg-green-line opacity-50" />
      </div>
      <div className="relative grid items-center gap-6 px-5 py-6 sm:px-7 sm:pt-7 sm:pb-7.5 lg:py-7.5 lg:pr-9 lg:pl-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <p className="text-sm font-bold tracking-[0.02em] text-surface/70">실무 문제 출제, Orot에서</p>
          <h2 className="mt-2 text-[21px] leading-[1.32] sm:text-[25px] lg:text-[28px] font-extrabold tracking-[-0.035em]">
            우리 팀이 겪은 문제로
            <br />
            함께할 개발자를 찾아보세요
          </h2>
          <p className="mt-3 text-sm leading-relaxed sm:text-[15px] text-surface/80">
            실제 업무 상황을 문제로 내면, AI가 1차 평가한 답안을 받을 수 있어요.
          </p>
          {/* 출제 화면(새 문제 작성)으로 이동 */}
          <Link
            to={PATH.CORP_PROBLEM_NEW}
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-surface px-6 text-base font-extrabold whitespace-nowrap text-corp-navy hover:bg-surface/90"
          >
            새 문제 작성하기
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>

        <BannerCards />
      </div>
    </section>
  )
}
