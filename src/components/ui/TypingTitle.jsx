import { useEffect, useState } from 'react'

// 한 글자가 나타나는 간격(ms)
const TYPING_SPEED = 55

// 타자 치듯 한 글자씩 나타나는 제목
// - text: 보여 줄 전체 문구. 줄바꿈(\n)도 그대로 보인다
// - className: 글자 크기, 여백 같은 모양. 쓰는 곳에서 정한다
export default function TypingTitle({ text, className = '' }) {
  // 지금까지 보여 준 글자 수. 움직임 줄이기를 켠 사람에게는 처음부터 다 보여 준다
  const [count, setCount] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0))

  useEffect(() => {
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, text.length)), TYPING_SPEED)
    return () => clearInterval(timer)
  }, [text])

  return (
    <h2 aria-label={text} className={`relative whitespace-pre-line ${className}`}>
      {/* 보이지 않는 전체 문구가 자리를 미리 잡아, 글자가 늘어도 화면이 밀리지 않는다 */}
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {text.slice(0, count)}
      </span>
    </h2>
  )
}
