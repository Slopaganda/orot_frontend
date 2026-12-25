import { Archive, ArchiveRestore, RotateCw, Undo2 } from 'lucide-react'
import { DARK_BUTTON, LIGHT_BUTTON, PANEL } from '../utils/villageStyle.js'

// 꾸미기 아래 막대. 안내 글과, 고른 아이템의 버튼, 보관함과 처음으로, 다 꾸몄어요 버튼이 있다
// 보관함에서 꺼낸 아이템을 놓을 칸을 고르는 동안에는 취소 버튼만 있다
// - text: 안내 글
// - selected: 아이템을 골랐을 때 { canTurn, onTurn, onStow }, 아니면 null
// - storage: { count, onOpen, disabled }, revert: { onClick, disabled }, finish: { label, onClick, disabled }
// - cancel: 칸을 고르는 동안 { onClick }
// - storageButtonRef: 보관함을 닫으면 초점을 돌려줄 보관함 버튼
// - isCovered: 좁거나 낮은 화면에서 보관함 판이 아래를 덮고 있으면 감춘다
export default function EditBar({ text, selected, storage, revert, finish, cancel, storageButtonRef, isCovered }) {
  return (
    <div
      className={`fixed bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100vw-32px)] -translate-x-1/2 flex-col items-stretch gap-2 rounded-3xl p-4 md:w-max md:max-w-[calc(100vw-32px)] md:flex-row md:items-center md:gap-4.5 md:rounded-full md:py-2 md:pr-2 md:pl-6 ${isCovered ? 'max-md:hidden [@media(max-height:500px)]:hidden' : ''} ${PANEL}`}
    >
      <span role="status" className="text-center font-[650] text-balance md:text-left">
        {text}
      </span>
      {cancel && (
        <button type="button" onClick={cancel.onClick} className={LIGHT_BUTTON}>
          취소
        </button>
      )}
      {!cancel && (
        <div className="flex flex-wrap gap-1 md:shrink-0 md:flex-nowrap">
          {selected?.canTurn && (
            <button type="button" onClick={selected.onTurn} className={`flex-1 md:flex-none ${LIGHT_BUTTON}`}>
              <RotateCw aria-hidden="true" size={18} />
              돌리기
            </button>
          )}
          {selected && (
            <button type="button" onClick={selected.onStow} className={`flex-1 md:flex-none ${LIGHT_BUTTON}`}>
              <Archive aria-hidden="true" size={18} />
              보관함에 넣기
            </button>
          )}
          {!selected && (
            <button
              ref={storageButtonRef}
              type="button"
              onClick={storage.onOpen}
              disabled={storage.disabled}
              className={`flex-1 tabular-nums disabled:opacity-60 md:flex-none ${LIGHT_BUTTON}`}
            >
              <ArchiveRestore aria-hidden="true" size={18} />
              보관함 {storage.count}
            </button>
          )}
          <button
            type="button"
            onClick={revert.onClick}
            disabled={revert.disabled}
            className={`flex-1 disabled:opacity-50 md:flex-none ${LIGHT_BUTTON}`}
          >
            <Undo2 aria-hidden="true" size={18} />
            처음으로
          </button>
          <button
            type="button"
            onClick={finish.onClick}
            disabled={finish.disabled}
            className={`flex-1 disabled:opacity-60 md:flex-none ${DARK_BUTTON}`}
          >
            {finish.label}
          </button>
        </div>
      )}
    </div>
  )
}
