import * as THREE from 'three'
import { GRID_COLOR, SELECT_COLOR } from '../colors.js'
import { createCellFinder, TAP_DISTANCE } from './cells.js'
import { createFrame } from './frame.js'
import { CELL } from './ground.js'
import { toPosition } from './items.js'

// 끄는 동안 아이템을 땅에서 띄우는 높이
const LIFT = 0.7

// 꾸미기. 칸마다 판을 깔고, 아이템을 눌러 고르고, 끌어서 다른 칸에 놓게 한다
// - controls: 화면 돌리기. 아이템을 끄는 동안에는 끈다
// - getItems: 땅에 놓인 3D 아이템 목록을 돌려주는 함수. 새로 놓는 중이면 null을 돌려준다
// - drawShadow: 그림자를 다시 그리게 하는 함수
export function createEditor(scene, camera, canvas, controls, landSize, getItems, drawShadow) {
  const group = new THREE.Group()
  group.visible = false
  scene.add(group)

  // 칸마다 까는 하얀 판. 가는 선은 밝은 풀밭에서 보이지 않아서 판 사이의 틈으로 칸을 나눈다
  // 밤에는 함께 어두워지도록 빛을 받는 재질을 쓴다
  const gridGeometry = new THREE.PlaneGeometry(CELL - 0.5, CELL - 0.5).rotateX(-Math.PI / 2)
  const gridMaterial = new THREE.MeshLambertMaterial({
    color: GRID_COLOR,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  })
  for (let y = 0; y < landSize; y++) {
    for (let x = 0; x < landSize; x++) {
      const tile = new THREE.Mesh(gridGeometry, gridMaterial)
      tile.position.set(toPosition(x, landSize), 0.15, toPosition(y, landSize))
      group.add(tile)
    }
  }

  // 고른 칸의 노란 테두리
  const selection = createFrame(scene, landSize, SELECT_COLOR, 0.3)

  const findCell = createCellFinder(camera, canvas, landSize)

  // 누른 자리의 아이템과 그 칸. 건물의 지붕을 눌러도 그 건물을 고르고, 아이템이 없으면 땅의 칸을 돌려준다
  const ray = new THREE.Raycaster()
  const toCell = ({ position }) => [position.x, position.z].map((at) => Math.round(at / CELL + (landSize - 1) / 2))
  const findItem = (event) => {
    const { left, top, width, height } = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new THREE.Vector2(((event.clientX - left) / width) * 2 - 1, -((event.clientY - top) / height) * 2 + 1),
      camera,
    )
    const items = getItems()
    const [hit] = ray.intersectObjects(items, true)
    let object = hit?.object
    while (object && !items.includes(object)) object = object.parent

    // 나무는 바닥 판이 없어서, 나무 옆의 잔디를 누르면 그 칸에 있는 아이템을 고른다
    const { cell } = findCell(event)
    object ??= items.find((item) => toCell(item).join() === cell?.join())
    return object ? { object, cell: toCell(object) } : { object: null, cell }
  }

  // 꾸미는 중인지와, 고르거나 옮기면 부를 함수
  // - onSelect(x, y): 아이템이 있는 칸을 눌렀을 때. 빈칸을 누르면 (null)
  // - onMove(from, to): 아이템을 끌어 다른 칸에 놓았을 때. from과 to는 [x, y]
  let handlers = null

  // 누르고 있는 손가락(pointerId), 아이템과 그 칸, 처음 누른 자리, 끌었는지, 놓을 칸
  let drag = null

  // 왼쪽 버튼이나 첫 손가락만 받는다. 두 번째 손가락이 닿으면 끌던 아이템을 제자리에 두고 화면을 확대하게 한다
  const down = (event) => {
    if (drag) return release()
    if (!event.isPrimary || event.button !== 0) return
    if (!handlers || handlers.isLocked || !getItems()) return
    const { object, cell } = findItem(event)
    const { pointerId, clientX, clientY } = event
    drag = { pointerId, object, from: cell, at: [clientX, clientY], isDragged: false, to: null }

    // 아이템을 눌렀으면 화면 돌리기를 멈추고 아이템을 끈다
    if (object) {
      controls.enableRotate = false
      canvas.setPointerCapture(pointerId)
    }
  }

  // 끄는 동안 그림자가 전 자리에 남지 않게 지운다. 놓으면 원래 그림자가 있던 부품만 되돌린다
  let shadowParts = []
  const hideShadow = (object) => {
    if (shadowParts.length > 0) return
    object.traverse((part) => part.castShadow && shadowParts.push(part))
    shadowParts.forEach((part) => (part.castShadow = false))
    drawShadow()
  }
  const showShadow = () => {
    if (shadowParts.length === 0) return
    shadowParts.forEach((part) => (part.castShadow = true))
    shadowParts = []
    drawShadow()
  }

  const move = (event) => {
    if (event.pointerId !== drag?.pointerId) return
    if (Math.hypot(event.clientX - drag.at[0], event.clientY - drag.at[1]) >= TAP_DISTANCE) drag.isDragged = true
    if (!drag.object || !drag.isDragged) return
    hideShadow(drag.object)
    const { cell, point } = findCell(event)

    // 땅 밖에서 놓으면 옮기지 않는다
    if (!cell) {
      drag.to = null
      selection.show(null)
      return
    }
    drag.object.position.set(point.x, LIFT, point.z)
    drag.to = cell
    selection.show(cell)
  }

  // 끌던 아이템을 제자리로 돌려 둔다. 옮긴 아이템은 바뀐 마을을 받으면 새 자리에 다시 그린다
  const putBack = () => {
    const { object, from } = drag
    object?.position.set(toPosition(from[0], landSize), 0, toPosition(from[1], landSize))
    showShadow()
    selection.show(handlers?.selected)
  }

  // 손을 떼면 끌기를 끝내고 화면을 다시 돌릴 수 있게 한다
  const finish = () => {
    putBack()
    controls.enableRotate = true
    drag = null
  }

  const up = (event) => {
    if (event.pointerId !== drag?.pointerId) return

    // 빠르게 끌면 pointermove 없이 끝날 수 있어서 놓은 자리도 확인한다
    move(event)
    const { object, from, isDragged, to } = drag
    finish()

    // 다른 칸에 놓았으면 옮기고, 끌지 않았으면 누른 칸을 고른다
    // 빈 곳을 끌어 화면을 돌렸으면 아무것도 하지 않는다
    if (to && to.join() !== from.join()) handlers?.onMove(from, to)
    else if (object) handlers?.onSelect(...from)
    else if (!isDragged) handlers?.onSelect(null)
  }

  // 전화가 오는 등 누르기가 끊기면 옮기지 않는다
  const cancel = (event) => {
    if (event.pointerId === drag?.pointerId) finish()
  }

  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', cancel)

  // 끄는 사이에 꺼지거나 잠기거나 아이템을 다시 그리면 옮기지 않는다
  // 화면이 갑자기 돌지 않게 손을 뗄 때까지는 돌리기를 꺼 둔다
  const release = () => {
    if (!drag) return
    putBack()
    drag = { ...drag, object: null, isDragged: true, to: null }
  }

  // 꾸미기를 켜고 끈다. editing이 null이면 끈다
  // - editing.selected: 고른 칸 [x, y] 또는 null, editing.onSelect·onMove: 위의 함수
  // - editing.isLocked: 저장하거나 칸을 고르는 중이라 아이템을 만질 수 없는지
  const setEditing = (editing) => {
    handlers = editing
    group.visible = Boolean(editing)

    if (!editing || editing.isLocked) release()
    if (!drag) selection.show(editing?.selected)
  }

  const dispose = () => {
    canvas.removeEventListener('pointerdown', down)
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerup', up)
    canvas.removeEventListener('pointercancel', cancel)
    selection.dispose()
    gridGeometry.dispose()
    gridMaterial.dispose()
  }
  return { setEditing, release, dispose }
}
