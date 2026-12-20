import { useEffect, useState } from 'react'
import { getCountdown } from '../../../../utils/date.js'

const SECOND = 1000

// 마감까지 남은 시간을 1초마다 새로 계산한다. 계산은 utils/date.js의 getCountdown이 한다
// - paused: true면 타이머를 돌리지 않는다. 계산할 필요가 없을 때 쓴다
export default function useCountdown(deadlineAt, { paused = false } = {}) {
  // 지금 시각. 1초마다 바꿔서 화면이 다시 그려지게 한다
  const [now, setNow] = useState(() => Date.now())

  const countdown = getCountdown(deadlineAt, now)

  // 화면이 떠 있는 동안 1초 타이머를 돌린다. 마감 시각이 지나면 멈춘다
  useEffect(() => {
    if (paused || countdown.closed) return

    // 멈춰 있던 동안 지난 시간을 바로 한 번 반영한다. 그러지 않으면 첫 1초 동안 오래된 시각으로 계산된 값이 보인다
    const first = setTimeout(() => setNow(Date.now()), 0)
    const timer = setInterval(() => setNow(Date.now()), SECOND)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [paused, countdown.closed])

  return countdown
}
