import * as THREE from 'three'
import { MARK_COLOR } from '../colors.js'
import { createRoadFinder } from './exits.js'
import { CELL } from './ground.js'
import { createItems, toPosition } from './items.js'

// 이만큼(px)보다 덜 움직이고 뗐으면 화면을 돌린 게 아니라 누른 것이다
const TAP_DISTANCE = 6

// 아이템을 놓을 칸 고르기. 빈칸에 노란 판을 깔고, 누른 칸을 알려 주고, 고른 칸에 아이템을 미리 보여 준다
// - canvas: 누르는 것을 받을 3D 화면, cache: 한 번 불러온 모델을 모아 둔 Map
export function createPicker(scene, camera, canvas, landSize, cache) {
  const group = new THREE.Group()
  scene.add(group)

  const markGeometry = new THREE.PlaneGeometry(CELL - 0.5, CELL - 0.5).rotateX(-Math.PI / 2)
  const markMaterial = new THREE.MeshBasicMaterial({
    color: MARK_COLOR,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  })

  // 지금 고르는 중인 칸과, 칸을 누르면 부를 함수
  let cells = new Set()
  let onPick = null

  // 누른 자리의 칸. 땅을 지나는 평면과 만나는 곳을 칸 번호로 바꾼다
  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()
  const getCell = ({ clientX, clientY }) => {
    const { left, top, width, height } = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(((clientX - left) / width) * 2 - 1, -((clientY - top) / height) * 2 + 1),
      camera,
    )
    if (!ray.ray.intersectPlane(ground, hit)) return null
    return [Math.floor(hit.x / CELL + landSize / 2), Math.floor(hit.z / CELL + landSize / 2)]
  }

  // 화면을 끌어 돌린 것은 빼고, 노란 칸을 눌렀을 때만 알린다
  // 끌다가 제자리로 돌아와 놓아도 끈 것으로 본다
  let downAt = null
  let isDragged = false
  const down = (event) => {
    downAt = [event.clientX, event.clientY]
    isDragged = false
  }
  const move = (event) => {
    if (downAt && Math.hypot(event.clientX - downAt[0], event.clientY - downAt[1]) >= TAP_DISTANCE) isDragged = true
  }
  const up = (event) => {
    // 빠르게 끌면 pointermove 없이 끝날 수 있어서 놓은 자리도 확인한다
    move(event)
    if (!onPick || !downAt || isDragged) return
    const cell = getCell(event)
    if (cell && cells.has(cell.join())) onPick(...cell)
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)

  // 고르기를 보여 준다. picking이 null이면 모두 치운다
  // - picking.cells: 고를 수 있는 [x, y] 목록, picking.item: 놓을 아이템, picking.chosen: 고른 [x, y]
  // - picking.items, picking.level: 이웃한 길과 호수의 모양을 맞추려고 쓰는 지금의 마을
  let lastRequest = 0
  const setPicking = async (picking, handlePick) => {
    const request = ++lastRequest
    onPick = handlePick
    cells = new Set(picking?.cells.map((cell) => cell.join()))

    // 고른 칸에 놓았을 때의 모습. 길과 호수는 이웃한 칸에 따라 모양이 바뀌어서 마을 전체로 만든다
    let preview = null
    if (picking?.chosen) {
      const [x, y] = picking.chosen
      const ghost = { ...picking.item, villageItemId: 'preview', x, y, direction: 0 }
      const items = [...picking.items, ghost]
      const built = await createItems(items, landSize, picking.level, createRoadFinder(items, landSize), cache)
      preview = built.children.find(
        ({ position }) => position.x === toPosition(x, landSize) && position.z === toPosition(y, landSize),
      )
      if (request !== lastRequest) return
    }

    group.clear()
    if (preview) group.add(preview)
    picking?.cells.forEach(([x, y]) => {
      if (picking.chosen?.join() === `${x},${y}`) return
      const mark = new THREE.Mesh(markGeometry, markMaterial)
      mark.position.set(toPosition(x, landSize), 0.15, toPosition(y, landSize))
      group.add(mark)
    })
  }

  const dispose = () => {
    lastRequest++
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up)
    markGeometry.dispose()
    markMaterial.dispose()
  }
  return { setPicking, dispose }
}
