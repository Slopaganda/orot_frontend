import { useEffect, useState } from 'react'
import { pad } from '../../../../utils/date.js'

// 1초(ms)와 하루(ms)
const SECOND = 1000
const DAY = 86400 * SECOND

// 마감까지 남은 시간을 1초마다 새로 계산한다
export default function useCountdown(deadlineAt) {
  // ① 지금 시각. 1초마다 바꿔서 화면이 다시 그려지게 한다
  const [now, setNow] = useState(() => Date.now())

  // 화면이 떠 있는 동안만 1초 타이머를 돌린다
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), SECOND)
    return () => clearInterval(timer)
  }, [])

  // ② 마감까지 남은 시간(ms). 0 이하면 이미 마감이다
  const remaining = new Date(deadlineAt).getTime() - now
  if (remaining <= 0) return { closed: true, dday: '마감', clock: null }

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
