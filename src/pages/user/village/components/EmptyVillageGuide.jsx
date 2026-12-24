import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'
import { formatPoint } from '../utils/format.js'
import { DARK_BUTTON, PANEL } from '../utils/villageStyle.js'

// 빈 마을 안내. 아직 지은 것이 없을 때 빈 땅 위에 보여 준다. 상점과 꾸미기 버튼을 가리지 않게 그 위에 띄운다
// 포인트가 없으면 연습 문제로, 있으면 상점으로 보낸다
// - balance: 쓸 수 있는 포인트, onShopOpen: 상점 가기를 누르면 부른다
export default function EmptyVillageGuide({ balance, onShopOpen }) {
  const hasPoint = balance > 0

  return (
    <section
      aria-label="빈 마을 안내"
      className={`absolute inset-x-4 bottom-[calc(max(24px,env(safe-area-inset-bottom))+70px)] mx-auto flex max-w-110 flex-col items-center gap-4 rounded-3xl px-6 py-5 text-center ${PANEL}`}
    >
      <div>
        <p className="text-lg font-bold">
          {hasPoint ? `${formatPoint(balance)}포인트를 받았어요` : '아직 빈 땅이에요'}
        </p>
        <p className="mt-1 text-balance text-(--text-soft)">
          {hasPoint
            ? '상점에서 마음에 드는 것을 골라 첫 아이템을 지어 보세요.'
            : '연습 문제를 통과하면 포인트를 받아 마을을 지을 수 있어요.'}
        </p>
      </div>
      {hasPoint ? (
        <button type="button" onClick={onShopOpen} className={DARK_BUTTON}>
          상점 가기
        </button>
      ) : (
        <Link to={PATH.PRACTICE} className={DARK_BUTTON}>
          연습 문제 풀기
        </Link>
      )}
    </section>
  )
}
