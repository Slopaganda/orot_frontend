import * as THREE from 'three'
import { CELL } from './ground.js'
import { loadModel } from './models.js'
import { DIRECTIONS, getLakePieces, getLots, getRoadPiece, LAKE_MODELS, ROAD_MODELS } from './tiles.js'

// 바닥이 없어서 둘레에 풀이 자라는 것
export const GRASSY_MODELS = ['cherry-tree', 'tree-bench', 'pine-grove']

// 놓인 자리(칸)를 3D 공간의 자리로 바꾼다. 땅 가운데가 0이다
export const toPosition = (cell, landSize) => (cell - (landSize - 1) / 2) * CELL

// 주어진 종류가 그 칸에 놓여 있는지 알려 주는 함수를 만든다
export const createFinder = (items, modelNames) => {
  const cells = new Set(items.filter(({ modelName }) => modelNames.includes(modelName)).map(({ x, y }) => `${x},${y}`))
  return (x, y) => cells.has(`${x},${y}`)
}

// 땅에 놓인 아이템을 모두 만든다. 보관함에 있거나 모델 파일이 없는 아이템은 건너뛴다
// - items: 서버에서 받은 아이템 목록, landSize: 땅 한 변의 칸 수, level: 내 레벨
// - isRoad: 그 칸이 길인지 알려 주는 함수
// - cache: 한 번 불러온 모델을 모아 둔 Map
// 불러오지 못한 모델이 있으면 userData.hasMissing이 true다
export async function createItems(items, landSize, level, isRoad, cache) {
  const group = new THREE.Group()
  const isLake = createFinder(items, LAKE_MODELS)
  const lots = getLots(items, isRoad)

  await Promise.all(
    items.map(async ({ x, y, modelName, direction }) => {
      if (x === null) return

      // 주차장은 길 쪽을 보고, 나루터는 물이 아닌 쪽에 저절로 붙는다
      let turn = lots.find((lot) => lot.x === x && lot.y === y)?.direction ?? direction
      if (modelName === 'dock-lake') turn = 3 - DIRECTIONS.findIndex(([dx, dy]) => !isLake(x + dx, y + dy))

      // 길과 호수는 바닥 조각을 깔고 그 위에 장식을 놓는다. 기본 호수(lake)는 장식 없이 바닥 조각만 있다
      const pieces = modelName === 'lake' ? [] : [{ modelName, turn }]
      const isLot = (lotX, lotY) =>
        lots.some((lot) => lot.x === lotX && lot.y === lotY && lot.gate.join() === `${x},${y}`)
      if (ROAD_MODELS.includes(modelName)) pieces.push(getRoadPiece(x, y, isRoad, isLot))
      if (LAKE_MODELS.includes(modelName)) pieces.push(...getLakePieces(x, y, isLake))

      const item = new THREE.Group()
      item.userData.height = 0
      item.position.set(toPosition(x, landSize), 0, toPosition(y, landSize))
      const models = await Promise.all(pieces.map((piece) => loadModel(piece.modelName, level, cache)))
      models.forEach((model, i) => {
        if (!model) {
          group.userData.hasMissing = true
          return
        }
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
