import { createFinder, toPosition } from './items.js'
import { DIRECTIONS, ROAD_MODELS } from './tiles.js'

// 마을을 드나드는 곳. 땅 끝까지 이어진 길마다 바로 바깥 칸에 성문이 선다
// 왼쪽 가운데의 성문은 바로 앞 칸에만 길이 있어도 이어진다
// 왼쪽으로 나가는 길이 없으면, 개울의 나무다리로 가는 오솔길 앞에 성문을 세운다
// 돌려받는 값: { x, y, side, line, hasRoad } 목록
// - x·y: 성문이 서는 칸, side: 밖으로 나가는 방향(0~3), hasRoad: 찻길인지 오솔길인지
// - line: 길 가운데의 자리. 양옆으로 난 길이면 z, 위아래로 난 길이면 x다
export function getExits(items, landSize) {
  const isRoad = createFinder(items, ROAD_MODELS)
  const middle = Math.floor((landSize - 1) / 2)
  const isMiddleRoad = isRoad(0, middle)
  const exits = []
  DIRECTIONS.forEach(([dx, dy], side) => {
    // 성문은 나란히 붙어 서지 않는다
    let last = -2
    for (let i = 0; i < landSize; i++) {
      const edge = dx + dy > 0 ? landSize - 1 : 0
      const [x, y] = dx ? [edge, i] : [i, edge]
      // 가운데 성문은 아래에서 세우므로 그 자리와 양옆은 건너뛴다
      if (side === 2 && isMiddleRoad && Math.abs(i - middle) < 2) continue
      if (i - last < 2 || !isRoad(x, y) || !isRoad(x - dx, y - dy)) continue
      last = i
      exits.push({ x: x + dx, y: y + dy, side, line: toPosition(i, landSize), hasRoad: true })
    }
  })
  if (!isMiddleRoad && exits.some(({ side }) => side === 2)) return exits
  return [...exits, { x: -1, y: middle, side: 2, line: toPosition(middle, landSize), hasRoad: isMiddleRoad }]
}

// 그 칸이 길인지 알려 주는 함수를 만든다. 찻길이 지나는 성문도 길로 친다
export function createRoadFinder(items, landSize) {
  const isRoad = createFinder(items, ROAD_MODELS)
  const gates = new Set(
    getExits(items, landSize)
      .filter(({ hasRoad }) => hasRoad)
      .map(({ x, y }) => `${x},${y}`),
  )
  return (x, y) => isRoad(x, y) || gates.has(`${x},${y}`)
}
