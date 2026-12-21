import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { createSpaceScene } from '../utils/spaceScene.js'
import { SPACE_SHADE } from '../utils/spaceColors.js'

// 기업 홈의 움직이는 우주 배경. 커서 쪽으로 방향을 틀며 별 사이를 날아가고, 오른쪽 아래 버튼으로 멈춘다
// 모션 줄이기 설정이면 멈춘 채로 시작한다. 부모(relative)를 가득 채운다
export default function StarSpace() {
  const stageRef = useRef(null)
  const skyRef = useRef(null)
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const scene = createSpaceScene({
      stage: stageRef.current,
      sky: skyRef.current,
      canvas: canvasRef.current,
    })
    sceneRef.current = scene
    return () => {
      scene.stop()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setPaused(paused)
  }, [paused])

  const label = paused ? '별빛 애니메이션 재생' : '별빛 애니메이션 일시정지'
  const Icon = paused ? Play : Pause

  return (
    <div ref={stageRef} className="absolute inset-0">
      <div ref={skyRef} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-space" />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full touch-pan-y" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: SPACE_SHADE }} />

      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setPaused(!paused)}
        className="absolute right-[4vw] bottom-[2.5vh] z-20 grid size-9 cursor-pointer place-items-center rounded-full border border-space-control-line bg-space-control-bg text-space-control backdrop-blur-sm transition hover:bg-space-control-hover focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-space-focus sm:right-[3.2vw] sm:bottom-[3.5vh] sm:size-10.5"
      >
        <Icon aria-hidden="true" className="size-4" fill="currentColor" />
      </button>
    </div>
  )
}
