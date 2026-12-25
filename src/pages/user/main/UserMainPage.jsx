import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import { USER_BACKDROP } from '../../../constants/backdrop.js'
import { PATH } from '../../../constants/paths.js'
import { useDraftSubmissions } from '../../../hooks/useSubmission.js'
import useAuthStore from '../../../stores/authStore.js'
import { listDrafts, memberIdFromToken } from '../../../utils/practiceDraft.js'
import EvaluationGuideDialog from './components/EvaluationGuideDialog.jsx'
import SwimmingDuck from './components/SwimmingDuck.jsx'
import useNow from './hooks/useNow.js'
import { GUEST_HERO, getUserHero } from './utils/hero.js'

// 구직자 메인 (/). 로그인하지 않아도 볼 수 있다
// 위쪽에 안내 문구와 버튼 두 개, 아래쪽에 커서를 따라 헤엄치는 고무 오리가 있다
export default function UserMainPage() {
  const loggedIn = useAuthStore((state) => state.role === 'USER')

  // 평가 안내 창이 열려 있는지
  const [guideOpen, setGuideOpen] = useState(false)

  // 쓰다 멈춘 기업 문제 풀이. 로그인한 구직자만 불러온다
  // - isPending: 처음 불러오는 중, isError: 실패. 다시 불러오기만 실패하면 data에 예전 목록이 남으므로 isError로 가른다
  const { data, isPending, isError } = useDraftSubmissions({ enabled: loggedIn })

  // 이 브라우저에 보관된 쓰다 멈춘 연습 풀이. 받기만 하고 쓰지 않은 문제는 뺀다
  // 아래의 useNow가 1초마다 화면을 다시 그리므로, 다른 탭에서 쓰거나 제출한 것도 바로 반영된다
  const memberId = useAuthStore((state) => memberIdFromToken(state.accessToken))
  const practiceDrafts = listDrafts(memberId).filter(({ content }) => content)

  // 컴퓨터 시계가 틀려도 남은 시간이 맞도록 서버 시각으로 맞춘다
  const now = useNow() + (data?.serverOffset ?? 0)

  const { title, description, primary, secondary } = loggedIn
    ? getUserHero(isError ? undefined : data?.drafts, now, practiceDrafts)
    : GUEST_HERO

  return (
    // 좁은 화면에서는 오리가 글과 겹치지 않도록 화면이 낮아도 높이를 남겨 둔다. PC에서는 창 높이에 맞춰 화면이 스크롤되지 않는다
    // 여기에 relative를 두지 않는다. 배경, 오리, 물결이 본문 여백을 벗어나 UserLayout 전체를 채운다
    <div className="min-h-189 sm:min-h-203 md:min-h-195.5 lg:min-h-0">
      <section className="relative z-20 pt-13 text-center sm:pt-18.5 md:pt-13.5">
        <h1 className="text-[min(42px,10.7vw)] leading-[1.08] font-extrabold tracking-[-0.04em] sm:text-[72px]">
          {title[0]}
          <br />
          {title[1]}
        </h1>

        {/* 불러오는 동안 문구와 버튼이 바뀌어 보이지 않게 자리만 잡아 둔다 */}
        <div className={loggedIn && isPending ? 'invisible' : ''}>
          <p className="mx-auto mt-4 max-w-155 text-[15.5px] leading-[1.7] text-balance text-muted">{description}</p>
          <div className="mt-6.5 flex justify-center gap-2.5">
            <Button as={Link} to={primary.to} state={{ from: PATH.HOME }} size="lg">
              {primary.label}
            </Button>
            {/* to가 없으면 이동하지 않고 평가 안내 창을 연다 */}
            {secondary.to ? (
              <Button as={Link} to={secondary.to} variant="ghost" size="lg">
                {secondary.label}
              </Button>
            ) : (
              <Button variant="ghost" size="lg" onClick={() => setGuideOpen(true)}>
                {secondary.label}
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 배경과 오리. 낮은 PC 창에서도 910px보다 줄이지 않고 창 아래로 넘친 부분만 잘라서, 오리가 글 위로 올라오지 않는다 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="relative h-full lg:min-h-227.5">
          {/* 메인만 쓰는 크림색 배경. 헤더 뒤까지 덮는다 */}
          <div aria-hidden="true" className="absolute inset-0" style={{ background: USER_BACKDROP }} />
          <SwimmingDuck />
        </div>
      </div>

      {guideOpen && <EvaluationGuideDialog onClose={() => setGuideOpen(false)} />}
    </div>
  )
}
