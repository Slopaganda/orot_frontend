import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import useCellCursor from '../hooks/useCellCursor.js'
import { createVillageScene } from '../utils/scene/createVillageScene.js'
import { LIGHT_BUTTON, PANEL } from '../utils/villageStyle.js'
import LoadingBar from './LoadingBar.jsx'

// 이 기기에서 3D를 그릴 수 있는지 확인한다. 확인에 쓴 자리는 바로 돌려준다
function canShow3D() {
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return context !== null
}

// 3D 마을. 화면 전체를 채운다
// - landSize: 내 땅 한 변의 칸 수, level: 내 레벨, items: 내 아이템 목록, fields: 분야별 포인트 목록
// - picking: 아이템을 놓을 칸을 고르는 중일 때 { cells, item, chosen }, 아니면 null
// - onPickCell: 노란 칸을 누르면 (x, y)로 부른다
// - editing: 꾸미는 중일 때 { selected, isLocked, onSelect, onMove }, 아니면 null
// - name: 화면을 읽어 주는 기능이 부를 마을 이름
export default function VillageScene({
  landSize,
  level,
  items,
  fields,
  picking,
  onPickCell,
  editing,
  name = '내 마을',
}) {
  // 3D 화면이 들어갈 자리
  const containerRef = useRef(null)

  // 만들어 둔 3D 화면. 3D를 못 쓰는 기기에서는 null이다
  const sceneRef = useRef(null)

  // 이 기기에서 3D를 보여 줄 수 있는지. 들어올 때 한 번만 확인한다
  const [isSupported] = useState(canShow3D)

  // 처음 놓을 건물을 불러온 비율(0~1). 다 놓으면 1이다
  const [progress, setProgress] = useState(0)

  // 불러오지 못한 건물이나 담이 있는지와, 다시 불러오기를 누른 횟수
  const [hasMissing, setHasMissing] = useState(false)
  const [retryCount, setRetryCount] = useState(0)

  // 들어올 때 3D 화면을 만들고, 나가거나 땅 크기가 바뀌면 정리한다
  // 화면에서 캔버스가 사라지기 전에 정리해야 메모리가 남지 않아서 useLayoutEffect를 쓴다
  useLayoutEffect(() => {
    if (!isSupported) return
    sceneRef.current = createVillageScene(containerRef.current, landSize, {
      onProgress: setProgress,
      onPlaced: setHasMissing,
    })
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [isSupported, landSize])

  // 아이템이나 레벨이 바뀌거나 다시 불러오기를 누르면 다시 놓는다. 보던 방향은 그대로다
  useEffect(() => {
    sceneRef.current?.setItems(items, level, fields)
  }, [landSize, level, items, fields, retryCount])

  // 칸 고르기를 보여 준다. 마을이 바뀌면 이웃한 길과 호수의 모양도 다시 맞춘다
  useEffect(() => {
    sceneRef.current?.setPicking(picking && { ...picking, items, level }, onPickCell)
  }, [landSize, picking, items, level, onPickCell])

  // 꾸미기를 켜고 끈다. 고른 칸이 바뀌면 테두리를 옮긴다
  useEffect(() => {
    sceneRef.current?.setEditing(editing)
  }, [landSize, editing])

  // 키보드로 칸 고르기. 3D 화면을 만든 뒤에 테두리를 그리도록 위의 useEffect들 다음에 둔다
  const cursor = useCellCursor({ containerRef, sceneRef, landSize, items, picking, onPickCell, editing })

  // 3D 대신 하늘과 풀밭 배경 위에 안내를 보여 준다
  if (!isSupported) {
    return (
      <div className="grid h-full place-items-center px-5">
        <div role="alert" className={`rounded-3xl px-8 py-7 text-center ${PANEL}`}>
          <p className="font-[650]">이 기기에서는 3D 마을을 볼 수 없어요.</p>
          <p className="mt-1.5 text-(--text-soft)">다른 브라우저나 기기에서 열어 주세요.</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div
        ref={containerRef}
        role={cursor.isActive ? 'application' : 'img'}
        aria-label={
          cursor.isActive
            ? '마을 칸 고르기. 화살표 키로 칸을 옮기고 Enter로 골라요.'
            : `3D로 보는 ${name}. 끌어서 돌리고, 휠이나 두 손가락으로 확대해요.`
        }
        className="absolute inset-0 cursor-grab outline-(--focus) focus-visible:outline-3 focus-visible:-outline-offset-4 active:cursor-grabbing"
        {...cursor.props}
      />

      {/* 건물을 불러오는 동안 */}
      {progress < 1 && <LoadingBar progress={progress} />}

      {/* 불러오지 못한 건물이나 담이 있을 때 */}
      {hasMissing && (
        <div
          role="alert"
          className={`absolute top-24 left-1/2 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-3 rounded-full py-1.25 pr-1.25 pl-5 text-sm ${PANEL}`}
        >
          마을 일부를 불러오지 못했어요.
          <button
            type="button"
            onClick={() => {
              setHasMissing(false)
              setRetryCount(retryCount + 1)
            }}
            className={LIGHT_BUTTON}
          >
            다시 불러오기
          </button>
        </div>
      )}

      {/* 키보드로 보고 있는 칸 */}
      <p
        role="status"
        className={
          cursor.guide
            ? `pointer-events-none absolute top-24 left-1/2 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-full px-4.5 py-2 text-sm md:top-[clamp(20px,4vh,44px)] ${PANEL}`
            : 'sr-only'
        }
      >
        {cursor.guide}
      </p>
    </>
  )
}
