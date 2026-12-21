import { useEffect, useRef } from 'react'
import { createVillageScene } from '../utils/scene/createVillageScene.js'

// 3D 마을. 화면 전체를 채운다
// - landSize: 내 땅 한 변의 칸 수
export default function VillageScene({ landSize }) {
  // 3D 화면이 들어갈 자리
  const containerRef = useRef(null)

  // 들어올 때 3D 화면을 만들고, 나가거나 땅 크기가 바뀌면 정리한다
  useEffect(() => {
    try {
      return createVillageScene(containerRef.current, landSize)
    } catch {
      // 3D를 못 쓰는 기기에서는 하늘과 풀밭 배경만 보인다
    }
  }, [landSize])

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="3D로 보는 내 마을. 끌어서 돌리고, 휠이나 두 손가락으로 확대해요."
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    />
  )
}
