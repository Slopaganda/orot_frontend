import * as THREE from 'three'
import { CELL } from './ground.js'

// 이만큼(px)보다 덜 움직이고 뗐으면 화면을 돌린 게 아니라 누른 것이다
export const TAP_DISTANCE = 6

// 화면에서 누른 자리가 땅의 어느 칸인지 알려 주는 함수를 만든다
// 돌려받은 함수는 { cell: [x, y] 또는 땅 밖이면 null, point: 땅 위의 3D 자리 }를 돌려준다
// - canvas: 누르는 것을 받을 3D 화면
export function createCellFinder(camera, canvas, landSize) {
  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const point = new THREE.Vector3()

  return ({ clientX, clientY }) => {
    const { left, top, width, height } = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(((clientX - left) / width) * 2 - 1, -((clientY - top) / height) * 2 + 1),
      camera,
    )
    if (!ray.ray.intersectPlane(ground, point)) return { cell: null, point }
    const x = Math.floor(point.x / CELL + landSize / 2)
    const y = Math.floor(point.z / CELL + landSize / 2)
    const isInside = Math.min(x, y) >= 0 && Math.max(x, y) < landSize
    return { cell: isInside ? [x, y] : null, point }
  }
}
