// 칸이나 길목마다 목적지까지 몇 걸음인지 센다. 숫자가 줄어드는 쪽으로 가면 가장 빠른 길이다
// - goals: 목적지 [x, y] 목록
// - getNext: 그 자리에서 한 걸음에 갈 수 있는 [x, y] 목록을 주는 함수
export function countSteps(goals, getNext) {
  const steps = new Map(goals.map((goal) => [goal.join(), 0]))
  const queue = [...goals]
  for (const spot of queue) {
    for (const next of getNext(...spot)) {
      if (steps.has(next.join())) continue
      steps.set(next.join(), steps.get(spot.join()) + 1)
      queue.push(next)
    }
  }
  return steps
}

// 목록에서 아무거나 하나 고른다
export const pickRandom = (list) => list[Math.floor(Math.random() * list.length)]
