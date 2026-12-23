import * as THREE from 'three'
import { CELL } from './ground.js'
import { toPosition } from './items.js'

// 칸 하나를 두르는 테두리. 꾸미기에서 고른 칸과, 키보드로 보고 있는 칸에 쓴다
// - color: 테두리 색, width: 테두리 두께
export function createFrame(scene, landSize, color, width) {
  // 모서리가 둥근 네모에서 안쪽 네모를 뺀 모양이다
  const shape = drawSquare(new THREE.Shape(), CELL / 2 + 0.05, 0.5)
  shape.holes.push(drawSquare(new THREE.Path(), CELL / 2 + 0.05 - width, 0.42))
  const geometry = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2)

  // 건물 바닥에 가리지 않게 늘 위에 그린다
  const material = new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true })
  const frame = new THREE.Mesh(geometry, material)
  frame.renderOrder = 1
  frame.visible = false
  scene.add(frame)

  // 테두리를 칸 [x, y]로 옮긴다. cell이 null이면 감춘다
  const show = (cell) => {
    frame.visible = Boolean(cell)
    if (cell) frame.position.set(toPosition(cell[0], landSize), 0.24, toPosition(cell[1], landSize))
  }

  const dispose = () => {
    scene.remove(frame)
    geometry.dispose()
    material.dispose()
  }
  return { show, dispose }
}

// 모서리가 둥근 네모를 그린다
// - half: 한 변의 절반, round: 모서리를 둥글리는 정도
function drawSquare(path, half, round) {
  path.moveTo(-half + round, -half)
  path.lineTo(half - round, -half)
  path.quadraticCurveTo(half, -half, half, -half + round)
  path.lineTo(half, half - round)
  path.quadraticCurveTo(half, half, half - round, half)
  path.lineTo(-half + round, half)
  path.quadraticCurveTo(-half, half, -half, half - round)
  path.lineTo(-half, -half + round)
  path.quadraticCurveTo(-half, -half, -half + round, -half)
  return path
}
