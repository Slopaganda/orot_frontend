import { useRef } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'
import { useShopItems } from '../../../../hooks/useVillage.js'
import { formatPoint } from '../utils/format.js'
import { getItemImage } from '../utils/itemImages.js'
import { DARK_BUTTON, FOCUS, ICON_BUTTON, PANEL, SHORT_PANEL } from '../utils/villageStyle.js'

// 포인트 상점. 탭을 골라 아이템을 보고, 짓기를 누르면 놓을 칸을 고르러 간다
// - tab: 열어 둔 탭(BUILDING 등). 아직 고르지 않았으면 null, onTabChange: 탭을 바꿀 때 부른다
// - balance: 쓸 수 있는 포인트, isFull: 빈칸이 없는지
// - onBuy: 짓기를 누르면 아이템으로 부른다, onClose: 닫기
export default function ShopPanel({ tab, onTabChange, balance, isFull, onBuy, onClose }) {
  const { data, isPending, isError, refetch } = useShopItems(true)
  const tabs = data?.tabs ?? []

  // 아직 탭을 고르지 않았으면 지금 포인트로 살 수 있는 아이템이 있는 탭을 연다
  const affordable = tabs.find(({ items }) => items.some(({ price }) => price <= balance))
  const current = tabs.find((shopTab) => shopTab.tab === tab) ?? affordable ?? tabs[0]

  // 탭 버튼들. 화살표 키로 옆 탭에 가면 그 버튼으로 초점을 옮긴다
  const tabRefs = useRef({})

  // 화살표 키로 옆 탭을 고른다
  const handleTabKey = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const index = tabs.indexOf(current)
    const next = tabs[(index + step + tabs.length) % tabs.length]
    onTabChange(next.tab)
    tabRefs.current[next.tab]?.focus()
  }

  return (
    <section
      role="dialog"
      aria-labelledby="shop-title"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className={`fixed inset-x-2 bottom-2 flex max-h-[72dvh] flex-col overflow-hidden rounded-[26px] transition duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 md:top-[clamp(16px,3vh,32px)] md:right-[clamp(16px,3vw,40px)] md:bottom-auto md:left-auto md:max-h-[calc(100dvh-130px)] md:w-107.5 ${SHORT_PANEL} ${PANEL}`}
    >
      <header className="flex justify-between gap-2 pt-5 pr-3 pb-3 pl-5.5 [@media(max-height:500px)]:pt-3 [@media(max-height:500px)]:pb-0">
        <div>
          <h2 id="shop-title" className="text-2xl font-bold tracking-tight">
            포인트 상점
          </h2>
          <p className="mt-1 text-sm text-(--text-soft) [@media(max-height:500px)]:hidden">
            포인트만 있으면 어떤 건물이든 지을 수 있어요.
          </p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="상점 닫기"
          className={`-mt-1.5 flex-none ${ICON_BUTTON}`}
        >
          <X aria-hidden="true" size={22} />
        </button>
      </header>

      {/* 아이템 종류 */}
      <div
        role="tablist"
        aria-label="상점 종류"
        onKeyDown={handleTabKey}
        className="flex flex-none gap-1 overflow-x-auto px-3 [scrollbar-width:none] md:px-4.5"
      >
        {tabs.map(({ tab: name, tabName }) => {
          const isSelected = name === current?.tab
          return (
            <button
              key={name}
              ref={(button) => (tabRefs.current[name] = button)}
              type="button"
              role="tab"
              id={`shop-tab-${name}`}
              aria-selected={isSelected}
              aria-controls="shop-goods"
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onTabChange(name)}
              className={`h-10 flex-none cursor-pointer rounded-full px-3.25 text-[14.5px] font-[650] whitespace-nowrap transition-colors ${FOCUS} ${isSelected ? 'bg-(--text) text-(--paper)' : 'text-(--text-soft) hover:bg-(--sand-light)'}`}
            >
              {tabName}
            </button>
          )
        })}
      </div>

      <p className="mx-5.5 mt-3.5 mb-3 flex [@media(max-height:500px)]:my-1.5 items-center gap-2 text-(--text-soft) tabular-nums">
        내 포인트 <b className="text-lg font-bold text-(--text)">{formatPoint(balance)}</b>
        <Link
          to={PATH.PRACTICE}
          className={`ml-auto rounded-full text-sm font-[650] underline underline-offset-4 ${FOCUS}`}
        >
          연습 문제로 포인트 받기
        </Link>
      </p>
      {isFull && (
        <p className="mx-5.5 mb-2.5 font-[650] text-(--warn)">
          빈칸이 없어요. 꾸미기에서 안 쓰는 아이템을 보관함에 넣으면 자리가 생겨요.
        </p>
      )}

      {isPending && (
        <p role="status" className="px-5.5 pb-6 text-(--text-soft)">
          상점을 여는 중이에요
        </p>
      )}
      {isError && (
        <div role="alert" className="flex items-center justify-between gap-3 px-5.5 pb-6">
          상점을 열지 못했어요.
          <button type="button" onClick={() => refetch()} className={DARK_BUTTON}>
            다시 불러오기
          </button>
        </div>
      )}

      {/* 아이템 목록. 탭을 바꾸면 맨 위부터 보이게 key로 새로 그린다 */}
      {current && (
        <ul
          key={current.tab}
          id="shop-goods"
          role="tabpanel"
          aria-labelledby={`shop-tab-${current.tab}`}
          className="grid gap-2 overflow-y-auto overscroll-contain px-3 pb-3 md:gap-2.5 md:px-4.5 md:pb-4.5"
        >
          {current.items.map((item) => {
            const lack = item.price - balance
            const label = lack > 0 ? `${item.price}포인트, ${lack} 모자라요` : `${item.price}포인트로 짓기`
            return (
              <li
                key={item.itemId}
                className="grid grid-cols-[116px_1fr] items-center gap-3 rounded-[20px] bg-(--card) py-2.5 pr-3.5 pl-2 md:grid-cols-[148px_1fr]"
              >
                <img
                  src={getItemImage(item.modelName)}
                  alt=""
                  width="180"
                  height="150"
                  className="h-24 w-full object-contain md:h-28"
                />
                <div>
                  <h3 className="text-lg font-bold tracking-tight">{item.name}</h3>
                  <p className="mt-px mb-2 text-sm leading-snug text-(--card-text)">{item.description}</p>
                  <button
                    type="button"
                    disabled={lack > 0 || isFull}
                    onClick={() => onBuy(item)}
                    aria-label={`${item.name}, ${label}`}
                    className={`w-full text-sm tabular-nums disabled:cursor-default disabled:bg-(--disabled) disabled:text-(--disabled-text) disabled:active:scale-100 ${DARK_BUTTON}`}
                  >
                    {label}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
