import { useEffect, useState } from 'react'

// 저장하지 않고 나가려고 할 때 묻기. 브라우저의 뒤로 가기를 눌러도 확인 창을 연다
// [isLeaving, setIsLeaving]을 돌려준다. isLeaving은 확인 창이 열려 있는지다
// - isChanged: 저장하지 않은 꾸미기가 있는지
export default function useLeaving(isChanged) {
  const [isLeaving, setIsLeaving] = useState(false)

  // 같은 주소를 방문 기록에 하나 더 넣어 두면, 뒤로 가기를 눌러도 마을에 남아서 물어볼 수 있다
  useEffect(() => {
    if (!isChanged) return
    const guard = () => window.history.pushState({ ...window.history.state, isVillageGuard: true }, '')
    guard()

    // 확인 창이 열린 채로 또 뒤로 가도 나가지 않게 기록을 다시 넣는다
    const ask = () => {
      guard()
      setIsLeaving(true)
    }
    window.addEventListener('popstate', ask)
    return () => {
      window.removeEventListener('popstate', ask)

      // 저장했거나 처음으로 되돌렸으면 넣어 둔 기록에서 돌아온다. 다른 화면으로 옮겼으면 그대로 둔다
      if (window.history.state?.isVillageGuard) window.history.back()
    }
  }, [isChanged])

  return [isLeaving, setIsLeaving]
}
