import { useSyncExternalStore } from 'react'

const wideScreen = window.matchMedia('(min-width: 64rem)')

const subscribe = (onChange) => {
  wideScreen.addEventListener('change', onChange)
  return () => wideScreen.removeEventListener('change', onChange)
}

// 챗봇을 크게 볼 수 있는 폭(lg)인지 알려 준다. 창 크기가 바뀌면 다시 그린다
export default function useIsWide() {
  return useSyncExternalStore(subscribe, () => wideScreen.matches)
}
