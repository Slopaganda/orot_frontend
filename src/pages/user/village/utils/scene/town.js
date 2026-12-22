import * as THREE from 'three'
import { toPosition } from './items.js'
import { loadModel } from './models.js'
import { DIRECTIONS, getRoadPiece } from './tiles.js'

// 내 땅 바깥으로 이웃 동네를 몇 칸까지 채울지. 작은 화면은 덜 채운다
const TOWN_SIZE = 11
const SMALL_TOWN_SIZE = 8

// 자리마다 늘 같은 0~1 값. 들어올 때마다 동네 모습이 바뀌지 않는다
const getChance = (x, y) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return value - Math.floor(value)
}

// 내 땅을 둘러싼 이웃 동네를 만든다. 길, 집, 상가, 나무가 있다
// - isRoad: 그 칸이 길인지 알려 주는 함수
// - isSmall: 휴대폰처럼 작은 화면인지
// - cache: 한 번 불러온 모델을 모아 둔 Map
export async function createTown(landSize, isRoad, isSmall, cache) {
  const size = isSmall ? SMALL_TOWN_SIZE : TOWN_SIZE
  const isMine = (cell) => cell >= 0 && cell < landSize

  // 모델마다 놓을 자리를 모은다
  const spots = {}
  const put = (modelName, x, y, turn, scale = 1) => {
    spots[modelName] ??= []
    spots[modelName].push({ x: toPosition(x, landSize), z: toPosition(y, landSize), turn, scale })
  }

  for (let y = -size; y < landSize + size; y++) {
    for (let x = -size; x < landSize + size; x++) {
      if (isMine(x) && isMine(y)) continue
      if (isRoad(x, y)) {
        const { modelName, turn } = getRoadPiece(x, y, isRoad)
        put(modelName, x, y, turn)
        continue
      }

      // 내 땅 바로 옆에는 낮은 집만 둬서 내 건물을 가리지 않는다
      const isNear = Math.max(-x, -y, x - landSize + 1, y - landSize + 1) === 1
      const chance = getChance(x - landSize, y - landSize)
      const kind = Math.floor(getChance(x + 3, y * 2) * 6)

      // 집은 길을 바라본다. 길에 닿지 않는 칸은 나무를 심는다
      const roadSide = DIRECTIONS.findIndex(([dx, dy]) => isRoad(x + dx, y + dy))
      if (roadSide < 0 || chance < (isNear ? 0.3 : 0.16)) {
        const tree = chance < 0.04 ? 'town-blossom' : chance < 0.11 ? 'town-pine' : 'town-tree'
        const count = 1 + Math.floor(getChance(y, x) * 2.4)
        for (let i = 0; i < count; i++) {
          const shiftX = (getChance(x + i, y - i) - 0.5) * 0.55
          const shiftY = (getChance(x - i, y + i * 3) - 0.5) * 0.55
          put(tree, x + shiftX, y + shiftY, kind + i, 0.75 + chance * 0.35)
        }
        continue
      }
      const turn = 1 - roadSide
      if (!isNear && chance > 0.8) put(`town-shop-${kind + 1}`, x, y, turn)
      else put(`town-house-${isNear ? (kind % 2) * 3 + 1 : kind + 1}`, x, y, turn)
    }
  }

  const town = new THREE.Group()
  await Promise.all(
    Object.entries(spots).map(async ([modelName, places]) => {
      const model = await loadModel(modelName, 1, cache)
      if (model) town.add(...createInstances(model, places))
    }),
  )
  return town
}

// 같은 모델을 여러 자리에 한꺼번에 그린다. 하나씩 그리는 것보다 훨씬 빠르다
function createInstances(model, places) {
  const meshes = []
  const place = new THREE.Object3D()
  model.updateMatrixWorld(true)
  model.traverse((part) => {
    if (!part.isMesh) return
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, places.length)
    places.forEach(({ x, z, turn, scale }, i) => {
      place.position.set(x, 0, z)
      place.rotation.y = (turn * Math.PI) / 2
      place.scale.setScalar(scale)
      place.updateMatrix()
      mesh.setMatrixAt(i, place.matrix.multiply(part.matrixWorld))
    })
    mesh.castShadow = true
    mesh.receiveShadow = true
    meshes.push(mesh)
  })
  return meshes
}
