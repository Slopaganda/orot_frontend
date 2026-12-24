import { X } from 'lucide-react'
import { getItemImage } from '../utils/itemImages.js'
import { DARK_BUTTON, ICON_BUTTON, PANEL, SHORT_PANEL } from '../utils/villageStyle.js'

// 꾸미기에서 여는 보관함. 보관함에 넣어 둔 아이템을 골라 빈칸에 다시 놓는다
// 넓은 화면에서는 오른쪽 위, 좁은 화면에서는 아래에 뜬다
// - items: 보관함에 있는 아이템, isFull: 빈칸이 없는지
// - onTake: 꺼내 놓기를 누르면 villageItemId로 부른다
export default function StoragePanel({ items, isFull, onTake, onClose }) {
  return (
    <section
      aria-labelledby="storage-title"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className={`fixed inset-x-2 bottom-2 flex max-h-[60dvh] flex-col overflow-hidden rounded-[26px] transition duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 md:top-[clamp(16px,3vh,32px)] md:right-[clamp(16px,3vw,40px)] md:bottom-auto md:left-auto md:max-h-[calc(100dvh-160px)] md:w-90 ${SHORT_PANEL} ${PANEL}`}
    >
      <header className="flex justify-between gap-2 pt-5 pr-3 pb-3 pl-5.5 [@media(max-height:500px)]:pt-3 [@media(max-height:500px)]:pb-1.5">
        <div>
          <h2 id="storage-title" className="text-2xl font-bold tracking-tight">
            보관함
          </h2>
          <p className="mt-1 text-sm text-(--text-soft) [@media(max-height:500px)]:hidden">
            넣어 둔 아이템을 빈칸에 다시 놓아요.
          </p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="보관함 닫기"
          title="닫기"
          className={`-mt-1.5 flex-none ${ICON_BUTTON}`}
        >
          <X aria-hidden="true" size={22} />
        </button>
      </header>

      {/* 비어 있을 때 */}
      {items.length === 0 && (
        <p className="px-5.5 pb-6 text-(--text-soft)">
          보관함이 비어 있어요. 마을에서 아이템을 고른 뒤 보관함에 넣어 보세요.
        </p>
      )}

      {/* 빈칸이 없어서 꺼내 놓을 수 없을 때 */}
      {items.length > 0 && isFull && (
        <p className="mx-5.5 mb-2.5 font-[650] text-(--warn)">
          빈칸이 없어요. 마을에 있는 아이템을 보관함에 넣으면 자리가 생겨요.
        </p>
      )}

      {/* 넣어 둔 아이템 */}
      {items.length > 0 && (
        <ul className="grid gap-2 overflow-y-auto overscroll-contain px-3 pb-3 md:px-4.5 md:pb-4.5">
          {items.map((item) => (
            <li
              key={item.villageItemId}
              className="grid grid-cols-[96px_1fr] items-center gap-3 rounded-[20px] bg-(--card) py-2 pr-3.5 pl-2"
            >
              <img
                src={getItemImage(item.modelName)}
                alt=""
                width="180"
                height="150"
                className="h-20 w-full object-contain"
              />
              <div>
                <h3 className="mb-2 text-lg font-bold tracking-tight">{item.name}</h3>
                <button
                  type="button"
                  disabled={isFull}
                  onClick={() => onTake(item.villageItemId)}
                  aria-label={`${item.name} 꺼내 놓기`}
                  className={`w-full text-sm disabled:cursor-default disabled:bg-(--disabled) disabled:text-(--disabled-text) disabled:active:scale-100 ${DARK_BUTTON}`}
                >
                  꺼내 놓기
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
