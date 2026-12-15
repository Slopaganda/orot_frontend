import { useEffect, useState } from 'react'

// 서버 시각 기준으로 마감까지 남은 시간(ms)을 0.5초마다 다시 센다
export default function useCountdown(deadlineMs, serverOffset = 0) {
  const [clock, setClock] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])

  const now = clock + serverOffset
  return { now, remaining: deadlineMs == null ? null : deadlineMs - now }
}
