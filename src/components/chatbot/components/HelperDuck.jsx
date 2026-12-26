import { useEffect, useRef, useState } from 'react'
// ?url: 크기가 커서 앱 코드에 넣지 않고 따로 받는다. 오리 모델은 메인 화면과 같은 파일이라 한 번만 받는다
import micPartsUrl from '../../../assets/chatbot/mic-parts.json?url'
import helperPoster from '../../../assets/chatbot/helper-poster.webp'
import water from '../../../assets/chatbot/water.webp'
import duckModelUrl from '../../../assets/user-home/duck.json?url'
import duckShadow from '../../../assets/user-home/duck-shadow.webp'
import { CHATBOT_NAME } from '../../../constants/chatbot.js'
import { startHelperDuckScene } from '../utils/helperDuckScene.js'
import { TIPS } from '../utils/questions.js'

// 말풍선이 떠 있는 시간(ms)
const TIP_TIME = 6000

const fetchParts = async (url, signal) => {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`오리 모델을 받지 못했어요: ${response.status}`)
  return response.json()
}

// 마이크를 쓴 3D 오리. 누르면 질문을 건네고, 말풍선을 누르면 onAsk(질문)을 부른다. 3D를 쓸 수 없으면 그림이 남는다
export default function HelperDuck({ onAsk }) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [taps, setTaps] = useState(0)
  const [tipOpen, setTipOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const canvas = canvasRef.current
    let parts = null

    const start = () => {
      sceneRef.current = startHelperDuckScene(canvas, parts)
      setReady(sceneRef.current !== null)
    }
    const stop = () => {
      sceneRef.current?.stop()
      sceneRef.current = null
    }

    // 브라우저가 WebGL을 도중에 끄면 그림으로 바꾸고, 다시 켜지면 새로 시작한다
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        stop()
        setReady(false)
      },
      { signal },
    )
    canvas.addEventListener('webglcontextrestored', () => parts && start(), { signal })

    Promise.all([fetchParts(duckModelUrl, signal), fetchParts(micPartsUrl, signal)])
      .then(([duck, mic]) => {
        if (signal.aborted) return
        parts = [...duck, ...mic]
        start()
      })
      .catch(() => {})

    return () => {
      controller.abort()
      stop()
      // 창을 여닫을 때마다 WebGL이 쌓이면 브라우저가 메인 화면의 오리를 꺼 버리므로, 화면에서 사라졌으면 바로 돌려준다
      setTimeout(() => {
        if (!canvas.isConnected) canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [])

  useEffect(() => {
    if (taps === 0) return
    const timer = setTimeout(() => setTipOpen(false), TIP_TIME)
    return () => clearTimeout(timer)
  }, [taps])

  const handleTap = () => {
    sceneRef.current?.talk()
    setTaps(taps + 1)
    setTipOpen(true)
  }

  const tip = taps > 0 ? TIPS[(taps - 1) % TIPS.length] : null
  const hidden = ready ? '' : 'invisible'

  return (
    <div
      className="absolute inset-x-0 top-0 bottom-67.5 overflow-hidden mask-[linear-gradient(#000_86%,transparent)] bg-right-bottom bg-no-repeat"
      style={{ backgroundImage: `url(${ready ? water : helperPoster})`, backgroundSize: 'max(540px, 100%) 520px' }}
    >
      <div className="absolute -right-19 -bottom-8 size-106.5 origin-bottom-right [@media(height<44rem)]:scale-65">
        <img src={duckShadow} alt="" className={`absolute inset-0 size-full ${hidden}`} />
        <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 size-full ${hidden}`} />
        <button
          type="button"
          aria-label={`${CHATBOT_NAME} 오리. 누르면 말을 걸어요`}
          onClick={handleTap}
          className="absolute top-18 left-26 h-56 w-54 cursor-pointer rounded-[45%] focus-visible:outline-2 focus-visible:outline-point"
        />
      </div>

      <div role="status" className="absolute right-4 bottom-84 w-53 [@media(height<44rem)]:bottom-44">
        {tipOpen && (
          <button
            type="button"
            onClick={() => onAsk(tip.question)}
            className="min-h-13 w-full cursor-pointer rounded-2xl rounded-bl-sm bg-surface px-3.5 py-2 text-left text-sm leading-snug font-semibold tracking-tight shadow-lg transition duration-300 hover:bg-point-light focus-visible:outline-2 focus-visible:outline-point starting:translate-y-2 starting:opacity-0"
          >
            {tip.text}
          </button>
        )}
      </div>
    </div>
  )
}
