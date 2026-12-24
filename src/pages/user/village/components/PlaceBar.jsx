import { DARK_BUTTON, LIGHT_BUTTON, PANEL } from '../utils/villageStyle.js'

// 칸 고르기와 짓기를 안내하는 아래 막대. 글 하나와 버튼 한두 개가 있다
// - text: 안내 글
// - action: 진한 버튼 { label, onClick, disabled }. 없으면 감춘다
// - cancel: 밝은 버튼 { label, onClick, disabled }
export default function PlaceBar({ text, action, cancel }) {
  return (
    <div
      role="status"
      className={`fixed bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 flex w-[calc(100vw-32px)] -translate-x-1/2 flex-col items-stretch gap-2 rounded-3xl p-4 md:w-max md:max-w-[calc(100vw-32px)] md:flex-row md:items-center md:gap-4.5 md:rounded-full md:py-2 md:pr-2 md:pl-6 ${PANEL}`}
    >
      <span className="text-center font-[650] text-balance md:text-left">{text}</span>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={cancel.onClick}
          disabled={cancel.disabled}
          className={`flex-1 disabled:opacity-60 md:flex-none ${LIGHT_BUTTON}`}
        >
          {cancel.label}
        </button>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            disabled={action.disabled}
            className={`flex-1 tabular-nums disabled:opacity-60 md:flex-none ${DARK_BUTTON}`}
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  )
}
