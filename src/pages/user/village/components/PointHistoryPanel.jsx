import { X } from 'lucide-react'
import { usePointHistory } from '../../../../hooks/useVillage.js'
import { toShortDateText } from '../../../../utils/date.js'
import { formatPoint } from '../utils/format.js'
import { DARK_BUTTON, ICON_BUTTON, LIGHT_BUTTON, PANEL, SHORT_PANEL } from '../utils/villageStyle.js'

// 포인트 내역. 받은 포인트와 쓴 포인트를 최신순으로 보여 준다
// - onClose: 닫기
export default function PointHistoryPanel({ onClose }) {
  const { data, isPending, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = usePointHistory(true)
  const history = data?.pages.flatMap(({ content }) => content) ?? []

  return (
    <section
      role="dialog"
      aria-labelledby="history-title"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className={`fixed inset-x-2 bottom-2 flex max-h-[72dvh] flex-col overflow-hidden rounded-[26px] transition duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 md:top-[clamp(16px,3vh,32px)] md:right-[clamp(16px,3vw,40px)] md:bottom-auto md:left-auto md:max-h-[calc(100dvh-130px)] md:w-107.5 ${SHORT_PANEL} ${PANEL}`}
    >
      <header className="flex justify-between gap-2 pt-5 pr-3 pb-3 pl-5.5 [@media(max-height:500px)]:pt-3 [@media(max-height:500px)]:pb-0">
        <div>
          <h2 id="history-title" className="text-2xl font-bold tracking-tight">
            포인트 내역
          </h2>
          <p className="mt-1 text-sm text-(--text-soft) [@media(max-height:500px)]:hidden">
            연습 문제로 받은 포인트와 상점에서 쓴 포인트예요.
          </p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="포인트 내역 닫기"
          className={`-mt-1.5 flex-none ${ICON_BUTTON}`}
        >
          <X aria-hidden="true" size={22} />
        </button>
      </header>

      {isPending && (
        <p role="status" className="px-5.5 pb-6 text-(--text-soft)">
          내역을 불러오는 중이에요
        </p>
      )}
      {isError && (
        <div role="alert" className="flex items-center justify-between gap-3 px-5.5 pb-6">
          내역을 불러오지 못했어요.
          <button type="button" onClick={() => refetch()} className={DARK_BUTTON}>
            다시 불러오기
          </button>
        </div>
      )}
      {data && history.length === 0 && <p className="px-5.5 pb-6 text-(--text-soft)">아직 받은 포인트가 없어요.</p>}

      {/* 내역 목록. 받으면 문제 제목과 분야, 쓰면 산 아이템을 보여 준다 */}
      {history.length > 0 && (
        <ul className="overflow-y-auto overscroll-contain px-3 pb-3 md:px-4.5 md:pb-4.5">
          {history.map(({ type, point, occurredAt, problemTitle, fieldName, itemName }, index) => {
            const isEarn = type === 'EARN'
            return (
              <li
                key={`${occurredAt}-${index}`}
                className="flex items-center justify-between gap-3 border-b border-(--sand) px-2.5 py-3 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-[650]">{isEarn ? problemTitle : `${itemName} 짓기`}</p>
                  <p className="mt-0.5 text-sm text-(--text-soft)">
                    {isEarn && `${fieldName} · `}
                    {toShortDateText(new Date(occurredAt))}
                  </p>
                </div>
                <b className={`flex-none text-lg tabular-nums ${isEarn ? 'text-(--leaf)' : 'text-(--text-soft)'}`}>
                  {isEarn ? '+' : '−'}
                  {formatPoint(point)}
                </b>
              </li>
            )
          })}
          {hasNextPage && (
            <li className="pt-2">
              <button
                type="button"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className={`w-full ${LIGHT_BUTTON}`}
              >
                {isFetchingNextPage ? '불러오는 중' : '더 보기'}
              </button>
            </li>
          )}
        </ul>
      )}
    </section>
  )
}
