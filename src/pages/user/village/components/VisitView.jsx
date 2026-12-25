import { lazy, Suspense } from 'react'
import { House, LogOut, Shuffle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'
import { VILLAGE_BACKDROP, VILLAGE_COLORS, VILLAGE_NIGHT_BACKDROP } from '../utils/colors.js'
import { DARK_BUTTON, ICON_BUTTON, LIGHT_BUTTON, PANEL } from '../utils/villageStyle.js'
import SceneBoundary from './SceneBoundary.jsx'

// 3D 라이브러리가 커서 마을에 들어올 때만 내려받는다
const VillageScene = lazy(() => import('./VillageScene.jsx'))

// 다른 사람의 마을 구경. 보기만 하고 상점과 꾸미기는 없다
// - village: 구경 중인 마을, goRandom: 다른 마을 보기를 누르면 부른다
// - isPending: 다른 마을을 찾는 중인지, error: 다른 마을에 가지 못했을 때 보여 줄 글
// - isNight: 들어왔을 때 밤인지, loading: 3D를 불러오는 동안 보여 줄 글, onBack: 내 마을로 돌아가기
export default function VisitView({ village, goRandom, isPending, error, isNight, loading, onBack }) {
  const { nickname, level, title, landSize, fields, items } = village

  // 아래 버튼 위에 보여 줄 글
  const notice = error ?? (items.length === 0 ? '아직 지은 것이 없는 마을이에요.' : null)

  return (
    <main
      className="relative h-svh overflow-hidden font-sans text-[15px] font-medium break-keep text-(--text)"
      style={{ ...VILLAGE_COLORS, background: isNight ? VILLAGE_NIGHT_BACKDROP : VILLAGE_BACKDROP }}
    >
      {/* 마을이 바뀌면 처음부터 다시 그린다 */}
      <SceneBoundary key={nickname}>
        <Suspense fallback={loading}>
          <VillageScene
            landSize={landSize}
            level={level}
            items={items}
            fields={fields}
            picking={null}
            onPickCell={null}
            editing={null}
            name={`${nickname}님의 마을`}
          />
        </Suspense>
      </SceneBoundary>

      {/* 왼쪽 위: 누구의 마을인지 */}
      <section
        aria-label="구경 중인 마을"
        className={`absolute top-5 left-4 max-w-[calc(100vw-108px)] rounded-[27px] px-4.5 py-3 md:top-[clamp(20px,4vh,44px)] md:left-[4vw] ${PANEL}`}
      >
        <h1 className="text-lg leading-snug font-bold [overflow-wrap:anywhere]">{nickname}님의 마을</h1>
        <p className="mt-1 flex flex-wrap items-center gap-2 font-[650] tabular-nums">
          {title && <span className="-ml-1 rounded-full bg-(--gold) px-2.75 py-0.75 text-sm font-bold">{title}</span>}
          레벨 {level}
        </p>
      </section>

      {/* 아래 가운데: 안내와 버튼 */}
      <div className="absolute inset-x-4 bottom-[max(24px,env(safe-area-inset-bottom))] flex flex-col items-center gap-2.5">
        <p role="status" className={`rounded-full px-4.5 py-2 text-center text-sm empty:hidden ${PANEL}`}>
          {notice}
        </p>
        <div className={`flex gap-1 rounded-full p-1.25 ${PANEL}`}>
          <button
            type="button"
            onClick={goRandom}
            disabled={isPending}
            className={`disabled:opacity-60 ${LIGHT_BUTTON}`}
          >
            <Shuffle aria-hidden="true" size={18} />
            다른 마을 보기
          </button>
          <button type="button" autoFocus onClick={onBack} className={DARK_BUTTON}>
            <House aria-hidden="true" size={18} />내 마을로
          </button>
        </div>
      </div>

      {/* 오른쪽 위: 나가기. 뒤로 가기를 막으려고 넣어 둔 방문 기록을 메인으로 바꾼다 */}
      <div
        className={`absolute top-5 right-4 rounded-full p-1.25 md:top-[clamp(20px,4vh,44px)] md:right-[4vw] ${PANEL}`}
      >
        <Link to={PATH.HOME} replace aria-label="마을에서 나가기" title="나가기" className={ICON_BUTTON}>
          <LogOut aria-hidden="true" size={22} />
        </Link>
      </div>
    </main>
  )
}
