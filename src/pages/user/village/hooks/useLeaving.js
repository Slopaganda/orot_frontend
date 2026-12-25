import { useState } from 'react'
import useBackGuard from './useBackGuard.js'

// 저장하지 않고 나가려고 할 때 묻기. 브라우저의 뒤로 가기를 눌러도 확인 창을 연다
// [isLeaving, setIsLeaving]을 돌려준다. isLeaving은 확인 창이 열려 있는지다
// - isChanged: 저장하지 않은 꾸미기가 있는지
export default function useLeaving(isChanged) {
  const [isLeaving, setIsLeaving] = useState(false)

  // 확인 창이 열린 채로 또 뒤로 가도 나가지 않게 다시 막는다
  useBackGuard(isChanged, (guard) => {
    guard()
    setIsLeaving(true)
  })

  // 묻는 사이에 저장이 끝났으면 창을 닫는다
  if (isLeaving && !isChanged) setIsLeaving(false)

  return [isLeaving, setIsLeaving]
}
