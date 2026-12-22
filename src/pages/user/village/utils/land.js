// 땅에서 아무것도 놓이지 않은 칸 [x, y] 목록. 보관함에 있는 아이템은 x가 null이라 빼고 센다
export const getFreeCells = (landSize, items) => {
  const taken = new Set(items.filter(({ x }) => x !== null).map(({ x, y }) => `${x},${y}`))
  const cells = []
  for (let y = 0; y < landSize; y++) {
    for (let x = 0; x < landSize; x++) if (!taken.has(`${x},${y}`)) cells.push([x, y])
  }
  return cells
}
