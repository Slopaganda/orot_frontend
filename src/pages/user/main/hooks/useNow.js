import { useEffect, useState } from 'react'

// 지금 시각(ms)을 1초마다 새로 알려 준다. 화면을 켜 둔 채 마감이 지나도 바로 반영하려고 쓴다
export default function useNow() {
  const [now, setNow] = useState(() => Date.now())

  // 화면이 떠 있는 동안만 1초 타이머를 돌린다
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return now
}
