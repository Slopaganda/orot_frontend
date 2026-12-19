import * as THREE from 'three'
import { CELL } from './ground.js'
import { loadModel } from './models.js'
import { DIRECTIONS, getLakePieces, getRoadPiece, LAKE_MODELS, ROAD_MODELS } from './tiles.js'

// 나란히 놓으면 이어지는 건물
const WALL_MODELS = ['wall', 'garden-gate', 'star-beacon', 'castle']

// 반쪽 성벽을 돌리는 횟수(0~3)마다 이어지는 이웃 칸의 방향
const SIDES = [
  [0, -1],
  [-1, 0],
  [0, 1],
  [1, 0],
]

// 바닥이 없어서 둘레에 풀이 자라는 것
export const GRASSY_MODELS = ['wall', 'cherry-tree', 'tree-bench', 'pine-grove']

// 놓인 자리(칸)를 3D 공간의 자리로 바꾼다. 땅 가운데가 0이다
export const toPosition = (cell, landSize) => (cell - (landSize - 1) / 2) * CELL

// 주어진 종류가 그 칸에 놓여 있는지 알려 주는 함수를 만든다
const createFinder = (items, modelNames) => {
  const cells = new Set(items.filter(({ modelName }) => modelNames.includes(modelName)).map(({ x, y }) => `${x},${y}`))
  return (x, y) => cells.has(`${x},${y}`)
}

// 땅에 놓인 아이템을 모두 만든다. 보관함에 있거나 모델 파일이 없는 아이템은 건너뛴다
// - items: 서버에서 받은 아이템 목록, landSize: 땅 한 변의 칸 수, level: 내 레벨
// - isRoad: 그 칸이 길인지 알려 주는 함수. 이웃 동네의 길도 포함한다
// - cache: 한 번 불러온 모델을 모아 둔 Map
export async function createItems(items, landSize, level, isRoad, cache) {
  const group = new THREE.Group()
  const isLake = createFinder(items, LAKE_MODELS)
  const isWall = createFinder(items, WALL_MODELS)
  const countWalls = (...cells) => cells.filter(([x, y]) => isWall(x, y)).length

  await Promise.all(
    items.map(async ({ x, y, modelName, direction }) => {
      if (x === null) return

      const alongX = countWalls([x - 1, y], [x + 1, y])
      const alongY = countWalls([x, y - 1], [x, y + 1])

      // 성벽이 두 방향으로 이어지는 칸(꺾이거나 갈라지는 곳)은
      // 가운데에 기둥을 세우고, 이웃한 성벽 쪽마다 반쪽 성벽을 이어 틈이 없게 한다
      const pieces = []
      if (modelName === 'wall' && alongX && alongY) {
        pieces.push({ modelName: 'wall-post', turn: 0 })
        SIDES.forEach(([dx, dy], turn) => {
          if (isWall(x + dx, y + dy)) pieces.push({ modelName: 'wall-half', turn })
        })
      } else {
        // 성벽 줄의 양 끝에는 레벨 3부터 탑이 선다
        const isWallEnd = modelName === 'wall' && level >= 3 && (alongY || alongX) < 2

        // 성벽, 성문, 성은 이웃한 성벽 쪽으로 저절로 돌아간다. 이웃이 있으면 놓인 방향은 쓰지 않는다
        let turn = direction
        if (modelName === 'wall' && (alongX || alongY)) turn = alongY ? 0 : 1
        if (['garden-gate', 'castle'].includes(modelName) && (alongX || alongY)) turn = alongY ? 1 : 0

        // 나루터는 물이 아닌 쪽에 저절로 붙는다
        if (modelName === 'dock-lake') turn = 3 - DIRECTIONS.findIndex(([dx, dy]) => !isLake(x + dx, y + dy))
        pieces.push({ modelName: isWallEnd ? 'wall-tower' : modelName, turn })
      }

      // 길과 호수는 바닥 조각을 먼저 깔고 그 위에 장식을 놓는다
      if (ROAD_MODELS.includes(modelName)) pieces.push(getRoadPiece(x, y, isRoad))
      if (LAKE_MODELS.includes(modelName)) pieces.push(...getLakePieces(x, y, isLake))

      const item = new THREE.Group()
      item.userData.height = 0
      item.position.set(toPosition(x, landSize), 0, toPosition(y, landSize))
      const models = await Promise.all(pieces.map((piece) => loadModel(piece.modelName, level, cache)))
      models.forEach((model, i) => {
        if (!model) return
        const part = model.clone()
        part.rotation.y = (pieces[i].turn * Math.PI) / 2
        item.add(part)
        item.userData.height = Math.max(item.userData.height, model.userData.height)
      })
      group.add(item)
    }),
  )
  return group
}

// 그 칸이 길인지 알려 주는 함수를 만든다. 땅 밖은 이웃 동네의 길이다
export function createRoadFinder(items, landSize) {
  const isMyRoad = createFinder(items, ROAD_MODELS)
  const last = landSize - 1

  // 내 길이 땅 끝에 곧게 닿으면 이웃 동네로 이어진다
  const isExit = (x, y, dx, dy) => isMyRoad(x, y) && isMyRoad(x - dx, y - dy)

  // 이웃 동네의 길은 네 칸마다 하나씩 있다
  const isTownLine = (cell) => (cell < 0 ? (cell + 2) % 4 === 0 : cell > last && (cell - last - 2) % 4 === 0)

  return (x, y) => {
    const isInsideX = x >= 0 && x <= last
    const isInsideY = y >= 0 && y <= last
    if (isInsideX && isInsideY) return isMyRoad(x, y)
    if (isTownLine(x) || isTownLine(y)) return true
    if (isInsideY) return x < 0 ? isExit(0, y, -1, 0) : isExit(last, y, 1, 0)
    if (isInsideX) return y < 0 ? isExit(x, 0, 0, -1) : isExit(x, last, 0, 1)
    return false
  }
}
