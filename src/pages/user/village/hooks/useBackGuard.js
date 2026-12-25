import { useEffect, useEffectEvent } from 'react'

// 브라우저의 뒤로 가기를 눌러도 마을에서 나가지 않고 onBack을 부른다
// 같은 주소를 방문 기록에 하나 더 넣어 두면, 뒤로 가도 마을에 남아 있다
// - isOn: 뒤로 가기를 막을지
// - onBack(guard): 뒤로 가기를 눌렀을 때 부른다. guard()를 부르면 다음 뒤로 가기도 막는다
export default function useBackGuard(isOn, onBack) {
  const handleBack = useEffectEvent(onBack)

  useEffect(() => {
    if (!isOn) return
    const guard = () => window.history.pushState({ ...window.history.state, isVillageGuard: true }, '')
    guard()

    const back = () => handleBack(guard)
    window.addEventListener('popstate', back)
    return () => {
      window.removeEventListener('popstate', back)

      // 더 막지 않아도 되면 넣어 둔 기록에서 돌아온다
      // 다른 화면으로 옮기는 중이면 그대로 둔다. 주소가 바뀐 뒤에 알 수 있어서 잠깐 뒤에 확인한다
      setTimeout(() => {
        if (window.history.state?.isVillageGuard) window.history.back()
      })
    }
  }, [isOn])
}
