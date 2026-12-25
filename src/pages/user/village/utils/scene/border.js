import * as THREE from 'three'
import { CELL } from './ground.js'
import { toPosition } from './items.js'
import { loadModel } from './models.js'
import { getStreamX } from './terrain.js'
import { DIRECTIONS } from './tiles.js'

// 마을을 두르는 담. 아이템이 아니라서 땅의 칸을 쓰지 않고, 바로 바깥 칸에 저절로 선다
// 레벨 1은 나무 울타리, 2는 돌담, 3은 성벽, 4는 황금 지붕 성벽이다. 레벨마다 모델 파일이 있다

// 성문에서 마을 밖으로 이어지는 찻길의 칸 수. 끝은 안개에 가려서 보이지 않는다
const OUTER_ROAD = 48

// 불러온 모델을 여러 자리에 한 번에 그린다
// - spots: { x, z, turn } 목록. turn은 90도씩 돌린 횟수다
function createCopies(model, spots) {
  const group = new THREE.Group()
  const spot = new THREE.Object3D()
  model.updateMatrixWorld(true)
  model.traverse((part) => {
    if (!part.isMesh) return
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, spots.length)
    spots.forEach(({ x, z, turn }, i) => {
      spot.position.set(x, 0, z)
      spot.rotation.y = (turn * Math.PI) / 2
      spot.updateMatrix()
      mesh.setMatrixAt(i, spot.matrix.multiply(part.matrixWorld))
    })
    mesh.castShadow = part.castShadow
    mesh.receiveShadow = part.receiveShadow
    group.add(mesh)
  })
  return group
}

// 담과 성문, 마을 밖으로 이어지는 찻길을 만든다
// - level: 내 레벨, exits: 마을을 드나드는 곳 목록, cache: 한 번 불러온 모델을 모아 둔 Map
// 불러오지 못한 모델이 있으면 userData.hasMissing이 true다
export async function createBorder(landSize, level, exits, cache) {
  const half = (landSize * CELL) / 2
  const reach = half + CELL / 2
  const gates = new Set(exits.map(({ x, y }) => `${x},${y}`))

  // 네 면의 담. 바깥쪽이 앞이고, 성문 자리는 비운다
  const walls = DIRECTIONS.flatMap(([dx, dy], side) =>
    Array.from({ length: landSize }, (_, i) => {
      const edge = dx + dy > 0 ? landSize : -1
      const [x, y] = dx ? [edge, i] : [i, edge]
      return { x, y, turn: 1 - side }
    }),
  ).filter(({ x, y }) => !gates.has(`${x},${y}`))
  const toSpot = ({ x, y, turn }) => ({ x: toPosition(x, landSize), z: toPosition(y, landSize), turn })

  // 오른쪽 아래, 오른쪽 위, 왼쪽 위, 왼쪽 아래 모서리
  const corners = [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1],
  ].map(([x, z], turn) => ({ x: x * reach, z: z * reach, turn }))

  // 성문 칸부터 밖으로 이어지는 찻길과, 왼쪽 개울을 건너는 돌다리
  const roads = exits.filter(({ hasRoad }) => hasRoad)
  const outer = roads.flatMap(({ x, y, side }) => {
    const [dx, dy] = DIRECTIONS[side]
    return Array.from({ length: OUTER_ROAD }, (_, i) => toSpot({ x: x + dx * i, y: y + dy * i, turn: side }))
  })
  const bridges = roads
    .filter(({ side }) => side === 2)
    .map(({ line }) => ({ x: getStreamX(line, half), z: line, turn: 0 }))

  const group = new THREE.Group()
  await Promise.all(
    [
      ['border-wall', walls.map(toSpot)],
      ['border-corner', corners],
      ['border-gate', exits.map(({ x, y, side }) => toSpot({ x, y, turn: 1 - side }))],
      ['border-road', outer],
      ['border-bridge', bridges],
    ].map(async ([modelName, spots]) => {
      if (!spots.length) return
      const model = await loadModel(modelName, level, cache)
      if (model) group.add(createCopies(model, spots))
      else group.userData.hasMissing = true
    }),
  )
  return group
}
