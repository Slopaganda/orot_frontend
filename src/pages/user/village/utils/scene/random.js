// 늘 같은 순서로 나오는 0~1 난수. 다시 들어와도 풀과 나무가 같은 자리에 있다
export function createRandom(seed) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}
