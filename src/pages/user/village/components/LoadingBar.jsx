import { PANEL } from '../utils/villageStyle.js'

// 건물을 불러오는 동안 화면 가운데에 띄우는 진행 막대. 금방 끝나면 깜박이지 않게 조금 늦게 나타난다
// - progress: 불러온 비율(0~1)
export default function LoadingBar({ progress }) {
  const percent = Math.round(progress * 100)

  return (
    <div
      className={`pointer-events-none absolute top-1/2 left-1/2 w-60 -translate-1/2 rounded-3xl px-5.5 py-4 transition-opacity delay-300 duration-200 starting:opacity-0 ${PANEL}`}
    >
      <p className="flex justify-between gap-3 font-[650] tabular-nums">
        마을을 짓고 있어요 <span className="text-(--text-soft)">{percent}%</span>
      </p>
      <div
        role="progressbar"
        aria-label="마을을 짓고 있어요"
        aria-valuenow={percent}
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-(--sand)"
      >
        <div
          className="h-full origin-left rounded-full bg-(--leaf) transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  )
}
