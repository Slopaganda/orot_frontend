import { useEffect, useRef, useState } from 'react'
// ?url: 모델이 커서(1.7MB) 앱 코드에 넣지 않고 주소만 가져와, 화면이 뜬 뒤 따로 받는다
import duckModelUrl from '../../../../assets/duck/duck.json?url'
import duckPoster from '../../../../assets/duck/duck-poster.webp'
import duckShadow from '../../../../assets/duck/duck-shadow.webp'
import { startDuckScene } from '../utils/duckScene.js'

// 오리를 누르면 차례로 나오는 말. code는 코드 글씨로 보여 줄 부분
const LINES = [
  { code: 'undefined is not a function', text: '… 한 줄씩 설명해 볼래요?' },
  { text: '꽥. 테스트는 돌려 봤어요?' },
  { code: 'console.log', text: ' 찍어 보면 보일 거예요.' },
  { text: '설명하다 보면 답이 나와요. 꽥.' },
]

// 말풍선이 떠 있는 시간(ms)
const BUBBLE_TIME = 2600

// 물 위에서 커서를 따라 헤엄치는 고무 오리. 부모(relative)의 전체를 채운다
// 3D 모델을 불러오기 전이나 WebGL을 쓸 수 없을 때는 오리 그림이 대신 보인다
export default function SwimmingDuck() {
  const stageRef = useRef(null)
  const duckRef = useRef(null)
  const canvasRef = useRef(null)
  const shadowRef = useRef(null)
  const waterRef = useRef(null)
  const bubbleRef = useRef(null)
  const sceneRef = useRef(null)

  const [ready, setReady] = useState(false) // 움직이는 오리가 준비됐는지
  const [quacks, setQuacks] = useState(0) // 지금까지 누른 횟수. 말 순서를 정한다
  const [talking, setTalking] = useState(false) // 말풍선이 보이는지

  // 모델을 받아 장면을 시작하고, 화면을 떠나면 멈춘다
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const canvas = canvasRef.current
    let parts = null // 받은 모델(duck.json 내용)

    const start = () => {
      sceneRef.current = startDuckScene({
        stage: stageRef.current,
        duck: duckRef.current,
        canvas,
        shadow: shadowRef.current,
        water: waterRef.current,
        bubble: bubbleRef.current,
        parts,
      })
      setReady(sceneRef.current !== null)
    }

    const stop = () => {
      sceneRef.current?.stop()
      sceneRef.current = null
    }

    // 브라우저가 그래픽 기능(WebGL)을 도중에 끄면 오리 그림으로 바꾸고, 다시 켜지면 장면을 새로 시작한다
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault() // 막지 않으면 브라우저가 다시 켜 주지 않는다
        stop()
        setReady(false)
      },
      { signal },
    )
    canvas.addEventListener('webglcontextrestored', () => parts && start(), { signal })

    fetch(duckModelUrl, { signal })
      .then((response) => response.json())
      .then((model) => {
        if (signal.aborted) return
        parts = model
        start()
      })
      .catch(() => {}) // 못 받으면 오리 그림이 그대로 남는다

    return () => {
      controller.abort()
      stop()
    }
  }, [])

  // 누를 때마다 시간을 새로 재서 말풍선을 닫는다
  useEffect(() => {
    if (quacks === 0) return
    const timer = setTimeout(() => setTalking(false), BUBBLE_TIME)
    return () => clearTimeout(timer)
  }, [quacks])

  const handleClick = () => {
    sceneRef.current?.quack()
    setQuacks(quacks + 1)
    setTalking(true)
  }

  const line = quacks > 0 ? LINES[(quacks - 1) % LINES.length] : null
  const hidden = ready ? '' : 'invisible'

  return (
    <div ref={stageRef} className="absolute inset-0 overflow-hidden">
      {/* 물 */}
      <div
        aria-hidden="true"
        className="absolute -bottom-65 left-1/2 h-180 w-500 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--color-pond),transparent)]"
      />
      <canvas ref={waterRef} aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-0 h-115 w-full ${hidden}`} />

      {/* 움직이는 오리가 준비될 때까지 보이는 그림 */}
      {!ready && (
        <img src={duckPoster} alt="" className="absolute -bottom-6 left-1/2 size-130 max-w-none -translate-x-1/2" />
      )}

      <img
        ref={shadowRef}
        src={duckShadow}
        alt=""
        className={`pointer-events-none absolute top-0 left-0 size-130 max-w-none origin-top-left ${hidden}`}
      />
      <button
        ref={duckRef}
        type="button"
        aria-label="고무 오리. 누르면 꽥 하고 답해요"
        onClick={handleClick}
        className={`absolute top-0 left-0 size-130 origin-top-left cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-ink ${hidden}`}
      >
        <canvas ref={canvasRef} className="size-full" />
      </button>

      {/* 말풍선. 바깥은 자리(duckScene.js가 옮긴다), 안쪽은 나타나고 사라지는 모양 */}
      <div ref={bubbleRef} aria-live="polite" className="pointer-events-none absolute top-0 left-0 z-30 w-57.5">
        {line && (
          <p
            className={`mx-auto w-fit rounded-[14px] bg-ink px-3.5 py-3 text-[13px] leading-normal text-cream shadow-lg transition duration-200 ease-out starting:translate-y-1 starting:scale-95 starting:opacity-0 ${
              talking ? '' : 'translate-y-1 scale-95 opacity-0'
            }`}
          >
            {line.code && <code className="font-mono text-xs text-duck">{line.code}</code>}
            {line.text}
          </p>
        )}
      </div>
    </div>
  )
}
