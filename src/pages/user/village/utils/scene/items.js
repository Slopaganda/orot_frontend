import * as THREE from 'three'
import { CELL } from './ground.js'
import { loadModel } from './models.js'

// 나란히 놓으면 이어지는 건물
const WALL_MODELS = ['wall', 'garden-gate', 'star-beacon']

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
const toPosition = (cell, landSize) => (cell - (landSize - 1) / 2) * CELL

// 땅에 놓인 아이템을 모두 만든다. 보관함에 있거나 모델 파일이 없는 아이템은 건너뛴다
// - items: 서버에서 받은 아이템 목록, landSize: 땅 한 변의 칸 수, level: 내 레벨
// - cache: 한 번 불러온 모델을 모아 둔 Map
export async function createItems(items, landSize, level, cache) {
  const group = new THREE.Group()
  const placed = items.filter(({ x }) => x !== null)

  // 성벽 종류가 놓인 칸
  const wallCells = new Set(
    placed.filter(({ modelName }) => WALL_MODELS.includes(modelName)).map(({ x, y }) => `${x},${y}`),
  )
  const countWalls = (...cells) => cells.filter((cell) => wallCells.has(cell.join())).length

  await Promise.all(
    placed.map(async ({ x, y, modelName, direction }) => {
      const alongX = countWalls([x - 1, y], [x + 1, y])
      const alongY = countWalls([x, y - 1], [x, y + 1])

      // 놓을 조각. 성벽이 두 방향으로 이어지는 칸(꺾이거나 갈라지는 곳)은
      // 가운데에 기둥을 세우고, 이웃한 성벽 쪽마다 반쪽 성벽을 이어 틈이 없게 한다
      const pieces = []
      if (modelName === 'wall' && alongX && alongY) {
        pieces.push({ modelName: 'wall-post', turn: 0 })
        SIDES.forEach(([dx, dy], turn) => {
          if (wallCells.has(`${x + dx},${y + dy}`)) pieces.push({ modelName: 'wall-half', turn })
        })
      } else {
        // 성벽 줄의 양 끝에는 레벨 3부터 탑이 선다
        const isWallEnd = modelName === 'wall' && level >= 3 && (alongY || alongX) < 2

        // 성벽과 성문은 이웃한 성벽 쪽으로 저절로 돌아간다. 이웃이 있으면 놓인 방향은 쓰지 않는다
        let turn = direction
        if (modelName === 'wall' && (alongX || alongY)) turn = alongY ? 0 : 1
        if (modelName === 'garden-gate' && (alongX || alongY)) turn = alongY ? 1 : 0
        pieces.push({ modelName: isWallEnd ? 'wall-tower' : modelName, turn })
      }

      const models = await Promise.all(pieces.map((piece) => loadModel(piece.modelName, level, cache)))
      if (models.includes(null)) return

      const item = new THREE.Group()
      item.position.set(toPosition(x, landSize), 0, toPosition(y, landSize))
      item.userData.height = Math.max(...models.map((model) => model.userData.height))
      models.forEach((model, i) => {
        const part = model.clone()
        part.rotation.y = (pieces[i].turn * Math.PI) / 2
        item.add(part)
      })
      group.add(item)
    }),
  )
  return group
}
