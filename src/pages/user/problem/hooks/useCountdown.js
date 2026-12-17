import { useEffect, useState } from 'react'
import { pad } from '../../../../utils/date.js'

// 1초(ms)와 하루(ms)
const SECOND = 1000
const DAY = 86400 * SECOND

// 마감까지 남은 시간을 1초마다 새로 계산한다
// - paused: true면 타이머를 돌리지 않는다. 계산할 필요가 없을 때 쓴다
export default function useCountdown(deadlineAt, { paused = false } = {}) {
  // ① 지금 시각. 1초마다 바꿔서 화면이 다시 그려지게 한다
  const [now, setNow] = useState(() => Date.now())

  // ② 마감까지 남은 시간(ms). 0 이하면 이미 마감이다
  const remaining = new Date(deadlineAt).getTime() - now
  const finished = remaining <= 0

  // 화면이 떠 있는 동안 1초 타이머를 돌린다. 마감 시각이 지나면 멈춘다
  useEffect(() => {
    if (paused || finished) return

    // 멈춰 있던 동안 지난 시간을 바로 한 번 반영한다. 그러지 않으면 첫 1초 동안 오래된 시각으로 계산된 값이 보인다
    const first = setTimeout(() => setNow(Date.now()), 0)
    const timer = setInterval(() => setNow(Date.now()), SECOND)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [paused, finished])

  if (finished) return { closed: true, dday: '마감', clock: null }

  // ③ 하루 이상 남았으면 꽉 찬 날수만 보여 준다
  const days = Math.floor(remaining / DAY)
  if (days > 0) return { closed: false, dday: `D-${days}`, clock: null }

  // ④ 하루 미만이면 D-DAY와 남은 시·분·초를 같이 보여 준다
  const secondsLeft = Math.floor(remaining / SECOND)
  const hours = Math.floor(secondsLeft / 3600)
  const minutes = Math.floor((secondsLeft % 3600) / 60)
  const seconds = secondsLeft % 60

  return { closed: false, dday: 'D-DAY', clock: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}` }
}
