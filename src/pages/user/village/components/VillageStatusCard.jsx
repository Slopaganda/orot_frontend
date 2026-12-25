import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { formatPoint } from '../utils/format.js'
import { FOCUS, LIGHT_BUTTON, PANEL } from '../utils/villageStyle.js'

// 내 상태 카드. 평소에는 칭호와 레벨만 보이고, 누르면 포인트가 펼쳐진다
// - village: 서버에서 받은 내 마을, onHistoryOpen: 포인트 내역 버튼을 누르면 부른다. 없으면 버튼을 감춘다
// - historyButtonRef: 포인트 내역을 닫으면 초점을 돌려줄 버튼
// - isCovered: 좁은 화면에서 상점, 포인트 내역, 놀러 가기 창이 떠 있으면 감춘다
export default function VillageStatusCard({ village, onHistoryOpen, historyButtonRef, isCovered }) {
  const { level, title, totalPoint, nextLevelPoint, pointToNextLevel, balance, fields } = village

  // 카드가 펼쳐져 있는지. 마을을 가리지 않게 접힌 채로 시작한다
  const [isOpen, setIsOpen] = useState(false)

  // 가장 높은 레벨이면 다음 레벨 포인트가 없다
  const isMaxLevel = nextLevelPoint === null

  // 레벨 막대를 채우는 비율 (0~1)
  const progress = isMaxLevel ? 1 : totalPoint / nextLevelPoint

  return (
    // 휴대폰에서는 오른쪽 나가기 버튼 자리를 비워 둔다. 화면이 낮으면 아래 버튼과 겹치지 않게 줄이고 카드 안에서 스크롤한다
    <section
      aria-label="내 상태"
      className={`absolute top-5 left-4 max-h-[calc(100svh-40px)] max-w-[calc(100vw-108px)] overflow-y-auto rounded-[27px] p-1.25 tabular-nums md:top-[clamp(20px,4vh,44px)] md:left-[4vw] [@media(max-height:500px)]:max-h-[calc(100svh-108px)] ${isOpen ? 'w-78.5' : ''} ${isCovered ? 'max-[800px]:hidden' : ''} ${PANEL}`}
    >
      {/* 칭호와 레벨. 누르면 펼치고 접는다. 레벨 0은 아직 칭호가 없다 */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="village-status"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-full px-3 font-bold whitespace-nowrap transition-colors hover:bg-(--sand-light) ${FOCUS}`}
      >
        {title && <span className="-ml-1 rounded-full bg-(--gold) px-2.75 py-0.75 text-sm">{title}</span>}
        레벨 {level}
        <ChevronDown
          aria-hidden="true"
          size={18}
          className={`ml-auto transition-transform duration-200 ease-out ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          id="village-status"
          className="px-3 pt-2 pb-3 transition duration-200 ease-out starting:-translate-y-1 starting:opacity-0"
        >
          {/* 다음 레벨까지 얼마나 왔는지 */}
          <div
            role="progressbar"
            aria-label="다음 레벨까지"
            aria-valuenow={Math.round(progress * 100)}
            className="h-2 overflow-hidden rounded-full bg-(--sand)"
          >
            <div className="h-full origin-left rounded-full bg-(--leaf)" style={{ transform: `scaleX(${progress})` }} />
          </div>
          <p className="mt-1.5 text-sm text-(--text-soft)">
            {isMaxLevel
              ? '가장 높은 레벨이에요'
              : `레벨 ${level + 1}까지 ${formatPoint(pointToNextLevel)}포인트 남았어요`}
          </p>

          {/* 쓸 수 있는 포인트 */}
          <p className="mt-2.5 flex items-baseline justify-between gap-3 border-t border-(--sand) pt-2.5 text-(--text-soft)">
            쓸 수 있는 포인트
            <b className="text-xl font-bold text-(--text)">{formatPoint(balance)}</b>
          </p>

          {/* 분야별로 받은 포인트 */}
          <h2 className="mt-2.5 text-sm font-[650]">분야별로 받은 포인트</h2>
          <dl className="mt-1.5 grid gap-1.25 text-sm">
            {fields.map(({ fieldId, fieldName, point }) => (
              <div key={fieldId} className="flex justify-between">
                <dt className="text-(--text-soft)">{fieldName}</dt>
                <dd className="font-[650]">{formatPoint(point)}</dd>
              </div>
            ))}
          </dl>

          {/* 포인트를 언제 받고 썼는지 */}
          {onHistoryOpen && (
            <button
              ref={historyButtonRef}
              type="button"
              onClick={onHistoryOpen}
              className={`mt-3 w-full text-sm ${LIGHT_BUTTON}`}
            >
              포인트 내역 보기
            </button>
          )}
        </div>
      )}
    </section>
  )
}
