import { useEffect, useRef, useState } from 'react'
import { createVillageScene } from '../utils/scene/createVillageScene.js'
import { PANEL } from '../utils/villageStyle.js'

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
export default function VillageScene({ landSize, level, items, fields, picking, onPickCell }) {
  // 3D 화면이 들어갈 자리
  const containerRef = useRef(null)

  // 만들어 둔 3D 화면. 3D를 못 쓰는 기기에서는 null이다
  const sceneRef = useRef(null)

  // 이 기기에서 3D를 보여 줄 수 있는지. 들어올 때 한 번만 확인한다
  const [isSupported] = useState(canShow3D)

  // 들어올 때 3D 화면을 만들고, 나가거나 땅 크기가 바뀌면 정리한다
  useEffect(() => {
    if (!isSupported) return
    sceneRef.current = createVillageScene(containerRef.current, landSize)
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [isSupported, landSize])

  // 아이템이나 레벨이 바뀌면 다시 놓는다. 보던 방향은 그대로다
  useEffect(() => {
    sceneRef.current?.setItems(items, level, fields)
  }, [landSize, level, items, fields])

  // 칸 고르기를 보여 준다. 마을이 바뀌면 이웃한 길과 호수의 모양도 다시 맞춘다
  useEffect(() => {
    sceneRef.current?.setPicking(picking && { ...picking, items, level }, onPickCell)
  }, [landSize, picking, items, level, onPickCell])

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
    <div
      ref={containerRef}
      role="img"
      aria-label="3D로 보는 내 마을. 끌어서 돌리고, 휠이나 두 손가락으로 확대해요."
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    />
  )
}
