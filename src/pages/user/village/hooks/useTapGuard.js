import { useEffect } from 'react'

// 화면의 (x, y)에 있는 버튼과 그 글자
const findButton = (x, y) => {
  const button = document.elementFromPoint(x, y)?.closest('button, a')
  return { button, label: button?.textContent }
}

// 빠르게 두 번 눌러도 두 번째가 다른 버튼을 누르지 않게 한다
// 마을에서는 누른 버튼이 사라지고 같은 자리에 다른 버튼이 나오는 곳이 많다
export default function useTapGuard() {
  useEffect(() => {
    let last = null
    const guard = (e) => {
      const { timeStamp: time, clientX: x, clientY: y } = e

      // 키보드로 누른 것은 막지 않는다
      if (e.detail === 0) return

      // 0.4초 안에 가까운 곳을 또 눌렀는데, 먼저 누른 자리의 버튼이 바뀌어 있으면 누르지 않은 것으로 한다
      if (last && time - last.time < 400 && Math.hypot(x - last.x, y - last.y) < 30) {
        const { button, label } = findButton(last.x, last.y)
        if (button !== last.button || label !== last.label) {
          e.preventDefault()
          e.stopPropagation()
          last.time = time
          return
        }
      }
      last = { ...findButton(x, y), time, x, y }
    }
    window.addEventListener('click', guard, true)

    // 나가기를 두 번 눌렀을 때 메인의 로그아웃이 눌리지 않게, 나간 뒤에도 잠깐 더 막는다
    return () => setTimeout(() => window.removeEventListener('click', guard, true), 400)
  }, [])
}
