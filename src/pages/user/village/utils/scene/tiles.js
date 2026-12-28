// 이웃한 칸에 따라 모양이 바뀌는 길과 호수의 조각을 고른다

// 길과 호수 종류. 명소 가운데 둘은 길과 호수 위에 놓인다
export const ROAD_MODELS = ['road', 'blossom-road', 'star-road', 'balloon-street']
export const LAKE_MODELS = [
  'lake',
  'fountain-lake',
  'pavilion-island',
  'windmill-island',
  'duck-lake',
  'boat-lake',
  'dock-lake',
]

// 오른쪽, 아래, 왼쪽, 위
export const DIRECTIONS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]

// 길 조각의 모델 파일. 앞의 숫자는 위 순서대로 길이 이어지면 1, 주차장이 붙어 있으면 2, 아니면 0이다
const ROAD_PIECES = {
  '0000': 'road-single',
  1000: 'road-end',
  1010: 'road-straight',
  1100: 'road-corner',
  1110: 'road-tee',
  1111: 'road-cross',
  1210: 'road-parking',
  1212: 'road-parking-both',
}

// 호수 조각의 모델 파일. 앞의 숫자는 오른쪽, 아래, 대각선 칸도 물이면 1이다
const LAKE_PIECES = {
  100: 'lake-side-right',
  '010': 'lake-side-down',
  110: 'lake-inner',
  111: 'lake-full',
}

// 길 한 칸에 놓을 조각 { modelName, turn }. turn은 90도씩 돌린 횟수다
// - isRoad: 그 칸이 길인지, isLot: 그 칸이 이 길을 바라보는 주차장인지 알려 주는 함수
export function getRoadPiece(x, y, isRoad, isLot) {
  const opens = DIRECTIONS.map(([dx, dy]) => {
    if (isRoad(x + dx, y + dy)) return 1
    return isLot(x + dx, y + dy) ? 2 : 0
  }).join('')

  // 주차장 입구 조각은 곧은 길에만 있다. 나머지는 주차장도 길로 친다
  for (const sides of [opens, opens.replaceAll('2', '1')]) {
    for (let turn = 0; turn < 4; turn++) {
      const modelName = ROAD_PIECES[sides.slice(4 - turn) + sides.slice(0, 4 - turn)]
      if (modelName) return { modelName, turn }
    }
  }
}

// 땅에 놓인 주차장 목록. 앞이 길이 아니면 옆에 있는 길 쪽으로 저절로 돌린다
// 돌려받는 값: { x, y, direction, gate } 목록. gate는 주차장이 바라보는 칸 [x, y]이다
export function getLots(items, isRoad) {
  const lots = items.filter(({ x, modelName }) => x !== null && modelName === 'parking-lot')
  return lots.map(({ x, y, direction }) => {
    const turned = [0, 1, 2, 3].map((turn) => {
      const next = (direction + turn) % 4
      const [dx, dy] = DIRECTIONS[(5 - next) % 4]
      return { x, y, direction: next, gate: [x + dx, y + dy] }
    })
    return turned.find(({ gate }) => isRoad(...gate)) ?? turned[0]
  })
}

// 호수 한 칸에 놓을 조각. 한 칸을 넷으로 나눠 조각 네 개를 돌려 가며 놓는다
// - isLake: 그 칸이 호수인지 알려 주는 함수
export function getLakePieces(x, y, isLake) {
  return [0, 1, 2, 3].map((turn) => {
    const [rightX, rightY] = DIRECTIONS[(4 - turn) % 4]
    const [downX, downY] = DIRECTIONS[(5 - turn) % 4]
    const right = isLake(x + rightX, y + rightY)
    const down = isLake(x + downX, y + downY)
    const corner = right && down && isLake(x + rightX + downX, y + rightY + downY)
    return { modelName: LAKE_PIECES[[right, down, corner].map(Number).join('')] ?? 'lake-corner', turn }
  })
}
