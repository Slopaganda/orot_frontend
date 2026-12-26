import { useEffect, useState } from 'react'

// 값이 delay(밀리초) 동안 바뀌지 않으면 그 값을 돌려준다. 검색어처럼 자주 바뀌는 값에 쓴다
export default function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
