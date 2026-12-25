import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Coins, LogOut, Paintbrush, ShoppingBag, Users } from 'lucide-react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import { PATH } from '../../../constants/paths.js'
import { useMyVillage } from '../../../hooks/useVillage.js'
import EditBar from './components/EditBar.jsx'
import EmptyVillageGuide from './components/EmptyVillageGuide.jsx'
import LeaveDialog from './components/LeaveDialog.jsx'
import PointHistoryPanel from './components/PointHistoryPanel.jsx'
import PlaceBar from './components/PlaceBar.jsx'
import ShopPanel from './components/ShopPanel.jsx'
import StoragePanel from './components/StoragePanel.jsx'
import SceneBoundary from './components/SceneBoundary.jsx'
import VisitPanel from './components/VisitPanel.jsx'
import VisitView from './components/VisitView.jsx'
import VillageStatusCard from './components/VillageStatusCard.jsx'
import useBackGuard from './hooks/useBackGuard.js'
import useEditing from './hooks/useEditing.js'
import useLeaving from './hooks/useLeaving.js'
import usePlacing from './hooks/usePlacing.js'
import useTapGuard from './hooks/useTapGuard.js'
import useVisiting from './hooks/useVisiting.js'
import { getDaylight } from './utils/daylight.js'
import { VILLAGE_BACKDROP, VILLAGE_COLORS, VILLAGE_NIGHT_BACKDROP, VILLAGE_NIGHT_TEXT } from './utils/colors.js'
import { formatPoint } from './utils/format.js'
import { DARK_BUTTON, ICON_BUTTON, LIGHT_BUTTON, PANEL } from './utils/villageStyle.js'

// 3D 라이브러리가 커서 마을에 들어올 때만 내려받는다
const VillageScene = lazy(() => import('./components/VillageScene.jsx'))

// 내 마을 (/village). 연습 문제로 받은 포인트와 레벨을 보여 준다
// 사이트와 별개인 게임 화면이라 헤더 없이 화면 전체를 쓰고, 나가기 버튼으로 메인에 돌아간다
export default function VillagePage() {
  const { data: village, isPending, isError, refetch } = useMyVillage()

  // 빠르게 두 번 눌렀을 때 뒤이어 나온 다른 버튼이 눌리지 않게 한다
  useTapGuard()

  // 들어왔을 때 밤인지. 3D를 불러오는 동안의 배경을 3D 하늘과 맞춘다
  const [isNight] = useState(() => getDaylight(new Date()).night > 0.66)

  // 상점이 열려 있는지와 고른 탭. 아직 고르지 않았으면 null
  const [isShopOpen, setIsShopOpen] = useState(false)
  const [shopTab, setShopTab] = useState(null)

  // 포인트 내역이 열려 있는지
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  // 상점에서 고른 아이템을 놓을 칸 고르기
  const { placing, bar, picking, isFull, start, pick } = usePlacing(village, refetch, () => setIsShopOpen(true))

  // 꾸미기. 옮기고 돌린 것은 다 꾸민 뒤 한 번에 저장한다
  const edit = useEditing(village, refetch)

  // 놀러 가기 창이 열려 있는지와 다른 마을 구경하기
  const [isVisitOpen, setIsVisitOpen] = useState(false)
  const visiting = useVisiting()

  // 나가기 확인 창이 열려 있는지. 저장하지 않은 꾸미기가 있을 때만 연다
  const [isLeaving, setIsLeaving] = useLeaving(edit.isChanged)
  const handleLeave = (e) => {
    if (!edit.isChanged) return
    e.preventDefault()
    setIsLeaving(true)
  }

  // 판을 닫으면 키보드가 있던 버튼으로 돌아간다
  const shopButtonRef = useRef(null)
  const historyButtonRef = useRef(null)
  const storageButtonRef = useRef(null)
  const editButtonRef = useRef(null)
  const visitButtonRef = useRef(null)

  // 버튼은 판이 닫혀야 다시 보이므로, 바로 그린 뒤에 초점을 옮긴다
  const closeShop = () => {
    flushSync(() => setIsShopOpen(false))
    shopButtonRef.current?.focus()
  }
  const closeHistory = () => {
    flushSync(() => setIsHistoryOpen(false))
    historyButtonRef.current?.focus()
  }
  const closeStorage = () => {
    flushSync(edit.storage.onClose)
    storageButtonRef.current?.focus()
  }

  // 놀러 가기 창을 닫거나 구경을 마치고 내 마을로 돌아올 때
  const closeVisit = () => {
    flushSync(() => {
      setIsVisitOpen(false)
      visiting.leave()
    })
    visitButtonRef.current?.focus()
  }

  // 구경하다 브라우저의 뒤로 가기를 눌러도 내 마을로 돌아온다
  useBackGuard(visiting.village !== null, closeVisit)

  // 꾸미기는 저장이 끝난 뒤에 닫히므로, 닫힌 것을 보고 꾸미기 버튼으로 돌아간다
  const wasEditing = useRef(false)
  useEffect(() => {
    if (wasEditing.current && !edit.isEditing) editButtonRef.current?.focus()
    wasEditing.current = edit.isEditing
  }, [edit.isEditing])

  // 상점, 포인트 내역, 놀러 가기, 칸 고르기, 꾸미기가 떠 있지 않을 때만 아래 버튼과 빈 마을 안내를 보여 준다
  const isIdle = !isShopOpen && !isHistoryOpen && !isVisitOpen && !placing && !edit.isEditing

  // 다른 마을을 구경하는 동안에는 내 마을 대신 보여 준다. 상점과 꾸미기는 나오지 않는다
  if (visiting.village) {
    return (
      <VisitView {...visiting} isNight={isNight} loading={<VillageLoading isNight={isNight} />} onBack={closeVisit} />
    )
  }

  return (
    <main
      className="relative h-svh overflow-hidden font-sans text-[15px] font-medium break-keep text-(--text)"
      style={{ ...VILLAGE_COLORS, background: isNight ? VILLAGE_NIGHT_BACKDROP : VILLAGE_BACKDROP }}
    >
      <h1 className="sr-only">내 마을</h1>

      {/* 불러오는 중 */}
      {isPending && <VillageLoading isNight={isNight} />}

      {/* 불러오지 못했을 때. 받아 둔 마을이 있으면 다시 조회가 실패해도 그대로 보여 준다 */}
      {isError && !village && (
        <div className="grid h-full place-items-center px-5">
          <div role="alert" className={`flex flex-col items-center gap-4 rounded-3xl px-8 py-7 text-center ${PANEL}`}>
            <p className="font-[650]">마을을 불러오지 못했어요.</p>
            <button type="button" onClick={() => refetch()} className={DARK_BUTTON}>
              다시 불러오기
            </button>
          </div>
        </div>
      )}

      {/* 3D 마을. 위에 뜨는 카드와 버튼보다 먼저 그려 뒤에 깔린다 */}
      {village && (
        <SceneBoundary>
          <Suspense fallback={<VillageLoading isNight={isNight} />}>
            <VillageScene
              landSize={village.landSize}
              level={village.level}
              items={edit.items}
              fields={village.fields}
              picking={edit.picking ?? picking}
              onPickCell={edit.picking ? edit.place : pick}
              editing={edit.editing}
            />
          </Suspense>
        </SceneBoundary>
      )}

      {/* 아래 버튼 위: 아직 지은 것이 없으면 다음에 할 일을 안내한다 */}
      {village?.items.length === 0 && isIdle && (
        <EmptyVillageGuide balance={village.balance} onShopOpen={() => setIsShopOpen(true)} />
      )}

      {/* 왼쪽 위: 내 상태. 누르면 펼쳐진다. 칸을 고르거나 꾸미는 동안에는 포인트 내역을 열지 않는다 */}
      {village && (
        <VillageStatusCard
          village={village}
          historyButtonRef={historyButtonRef}
          isCovered={isShopOpen || isHistoryOpen || isVisitOpen}
          onHistoryOpen={
            placing || edit.isEditing
              ? null
              : () => {
                  setIsShopOpen(false)
                  setIsVisitOpen(false)
                  visiting.leave()
                  setIsHistoryOpen(true)
                }
          }
        />
      )}

      {/* 아래 가운데: 상점 열기, 꾸미기, 놀러 가기. 쓸 수 있는 포인트는 카드를 펼치지 않아도 보이게 상점 버튼에 적는다
          휴대폰에서는 세 버튼이 한 줄에 들어가게 그림을 빼고 좁힌다 */}
      {village && isIdle && (
        <div
          className={`absolute bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 flex -translate-x-1/2 gap-1 rounded-full p-1.25 ${PANEL}`}
        >
          <button
            ref={shopButtonRef}
            type="button"
            aria-expanded={false}
            onClick={() => setIsShopOpen(true)}
            className={`max-sm:px-3 ${LIGHT_BUTTON}`}
          >
            <ShoppingBag aria-hidden="true" size={20} className="max-sm:hidden" />
            상점
            <span className="flex items-center gap-1 text-(--leaf) tabular-nums">
              <Coins aria-hidden="true" size={16} />
              <span className="sr-only">쓸 수 있는 포인트</span>
              {formatPoint(village.balance)}
            </span>
          </button>
          <button ref={editButtonRef} type="button" onClick={edit.start} className={`max-sm:px-3 ${LIGHT_BUTTON}`}>
            <Paintbrush aria-hidden="true" size={20} className="max-sm:hidden" />
            꾸미기
          </button>
          <button
            ref={visitButtonRef}
            type="button"
            aria-expanded={false}
            onClick={() => setIsVisitOpen(true)}
            className={`max-sm:px-3 ${LIGHT_BUTTON}`}
          >
            <Users aria-hidden="true" size={20} className="max-sm:hidden" />
            놀러 가기
          </button>
        </div>
      )}

      {/* 포인트 상점. 짓기를 누르면 닫고 칸을 고르러 간다 */}
      {village && isShopOpen && (
        <ShopPanel
          tab={shopTab}
          onTabChange={setShopTab}
          balance={village.balance}
          isFull={isFull}
          onBuy={(item) => {
            setIsShopOpen(false)
            start(item)
          }}
          onClose={closeShop}
        />
      )}

      {/* 포인트 내역 */}
      {isHistoryOpen && <PointHistoryPanel onClose={closeHistory} />}

      {/* 놀러 가기 */}
      {village && isVisitOpen && <VisitPanel {...visiting} isPrivate={village.isPrivate} onClose={closeVisit} />}

      {/* 칸 고르기와 짓기 안내 */}
      {bar && <PlaceBar {...bar} />}

      {/* 꾸미기 안내와 버튼 */}
      {edit.bar && <EditBar {...edit.bar} storageButtonRef={storageButtonRef} isCovered={Boolean(edit.storage)} />}

      {/* 꾸미기 보관함 */}
      {edit.storage && <StoragePanel {...edit.storage} onClose={closeStorage} />}

      {/* 오른쪽 위: 나가기. 글자 없이 그림만 보여 준다. 상점, 포인트 내역, 놀러 가기, 보관함이 같은 자리에 열리면 감춘다 */}
      <div
        hidden={isShopOpen || isHistoryOpen || isVisitOpen || Boolean(edit.storage)}
        className={`absolute top-5 right-4 rounded-full p-1.25 md:top-[clamp(20px,4vh,44px)] md:right-[4vw] ${PANEL}`}
      >
        <Link to={PATH.HOME} onClick={handleLeave} aria-label="마을에서 나가기" title="나가기" className={ICON_BUTTON}>
          <LogOut aria-hidden="true" size={22} />
        </Link>
      </div>

      {/* 저장하지 않고 나가려고 할 때 */}
      {isLeaving && <LeaveDialog onCancel={() => setIsLeaving(false)} />}
    </main>
  )
}

// 마을이나 3D 파일을 불러오는 동안 보이는 글
function VillageLoading({ isNight }) {
  return (
    <p
      role="status"
      className="grid h-full place-items-center"
      style={{ color: isNight ? VILLAGE_NIGHT_TEXT : undefined }}
    >
      마을을 짓고 있어요
    </p>
  )
}
