import { Pause, Play, RotateCcw } from 'lucide-react'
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

const CONTROL =
  'grid size-9 cursor-pointer place-items-center rounded-full border border-surface bg-surface/70 text-label shadow-sm backdrop-blur-sm transition hover:bg-surface focus-visible:outline-2 focus-visible:outline-point'

// 말풍선이 떠 있는 시간(ms)
const TIP_TIME = 6000

const fetchParts = async (url, signal) => {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`오리 모델을 받지 못했어요: ${response.status}`)
  return response.json()
}

// 마이크를 쓴 3D 오리. 누르면 질문을 건네고, 말풍선을 누르면 onAsk(질문)을 부른다. 3D를 쓸 수 없으면 그림이 남는다
// 작은 창(기본)에서는 고개로 커서를 보고, 기업 홈의 배경처럼 되돌리기와 정지 버튼이 있다
// 크게 보기 페이지(large)에서는 가만히 있다가 누르거나 답이 올 때(replyCount가 늘 때) 부리만 움직인다
export default function HelperDuck({
  large = false,
  busy = false,
  replyCount = 0,
  paused = false,
  onPausedChange,
  onAsk,
}) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const bubbleRef = useRef(null)
  const replyCountRef = useRef(replyCount)
  const [ready, setReady] = useState(false)
  const [taps, setTaps] = useState(0)
  const [tipOpen, setTipOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const canvas = canvasRef.current
    let parts = null

    const start = () => {
      sceneRef.current = startHelperDuckScene(canvas, parts, { still: large })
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
  }, [large])

  // 오리가 준비되기 전에 눌러 둔 정지도 여기서 반영한다
  useEffect(() => {
    if (ready) sceneRef.current?.setPaused(paused)
  }, [ready, paused])

  useEffect(() => {
    if (replyCount > replyCountRef.current) sceneRef.current?.talk()
    replyCountRef.current = replyCount
  }, [replyCount])

  useEffect(() => {
    if (taps === 0) return
    const close = () => setTipOpen(false)
    const closeOutside = ({ target }) => !bubbleRef.current?.contains(target) && close()
    const timer = setTimeout(close, TIP_TIME)
    document.addEventListener('pointerdown', closeOutside)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointerdown', closeOutside)
    }
  }, [taps])

  const handleTap = () => {
    sceneRef.current?.talk()
    setTaps(taps + 1)
    setTipOpen(true)
  }

  const tip = taps > 0 ? TIPS[(taps - 1) % TIPS.length] : null
  const hidden = ready ? '' : 'invisible'
  const PauseIcon = paused ? Play : Pause
  const pauseLabel = paused ? '오리 움직임 재생' : '오리 움직임 정지'

  const handleAsk = () => {
    setTipOpen(false)
    onAsk(tip.question, tip.purpose)
  }

  const duck = (
    <div
      className={`absolute ${
        large
          ? '-bottom-10 left-3.5 size-68'
          : '-right-19 -bottom-8 size-106.5'
      }`}
    >
      <img src={duckShadow} alt="" className={`absolute inset-0 size-full ${hidden}`} />
      <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 size-full ${hidden}`} />
      <button
        type="button"
        aria-label={`${CHATBOT_NAME} 오리. 누르면 말을 걸어요`}
        onMouseDown={(event) => event.preventDefault()}
        onClick={handleTap}
        className="absolute top-[17%] left-[24.5%] h-[52.5%] w-[50.5%] cursor-pointer rounded-[45%] focus-visible:outline-2 focus-visible:outline-point"
      />
    </div>
  )

  const bubble = (
    <div
      ref={bubbleRef}
      role="status"
      className={`absolute ${large ? 'inset-x-3 bottom-50 z-10 flex justify-center' : 'right-4 bottom-71 w-53 [@media(height<44rem)]:bottom-44'}`}
    >
      {tipOpen && (
        <button
          type="button"
          disabled={busy}
          onClick={handleAsk}
          className="relative cursor-pointer rounded-2xl bg-surface px-4 py-2 text-center text-sm leading-snug font-semibold tracking-tight text-balance break-keep drop-shadow-md transition after:absolute after:top-full after:left-1/2 after:-mt-1.5 after:size-3 after:-translate-x-1/2 after:rotate-45 after:rounded-br-xs after:bg-inherit duration-300 hover:bg-point-light focus-visible:outline-2 focus-visible:outline-point disabled:cursor-default starting:translate-y-2 starting:opacity-0"
        >
          {tip.text}
        </button>
      )}
    </div>
  )

  if (large) {
    return (
      <>
        <div
          className="absolute inset-x-0 -bottom-5 h-83 mask-[linear-gradient(transparent_20%,#000_60%)] bg-right-bottom bg-no-repeat"
          style={{ backgroundImage: `url(${water})`, backgroundSize: '346px 333px' }}
        />
        {!ready && (
          <div
            className="absolute -bottom-5 left-0 h-83 w-59 mask-[radial-gradient(86px_112px_at_150px_168px,#000_82%,transparent)] bg-right-bottom bg-no-repeat"
            style={{ backgroundImage: `url(${helperPoster})`, backgroundSize: '346px 333px' }}
          />
        )}
        {duck}
        {bubble}
      </>
    )
  }

  return (
    <>
      <div
        className="absolute inset-x-0 top-0 bottom-67.5 overflow-hidden mask-[linear-gradient(#000_86%,transparent)] bg-right-bottom bg-no-repeat"
        style={{ backgroundImage: `url(${water})`, backgroundSize: 'max(540px, 100%) 520px' }}
      >
        {/* 오리의 오른쪽 아래를 기준으로 줄인다. 3D가 준비되기 전의 그림도 같은 크기로 보이게 함께 묶는다 */}
        <div className="absolute inset-0 origin-[calc(100%-28px)_calc(100%-84px)] scale-80 [@media(height<44rem)]:scale-50">
          {!ready && (
            <div
              className="absolute right-0 -bottom-6 h-130 w-135 mask-[radial-gradient(160px_215px_at_406px_275px,#000_78%,transparent)]"
              style={{ backgroundImage: `url(${helperPoster})`, backgroundSize: '540px 520px' }}
            />
          )}
          {duck}
        </div>
        {bubble}
      </div>

      {ready && (
        <div className="absolute right-5 bottom-88 z-10 flex max-[22rem]:bottom-92 gap-2">
          <button
            type="button"
            aria-label="오리 앞을 보게 되돌리기"
            title="앞을 보게 되돌리기"
            onClick={() => sceneRef.current?.resetView()}
            className={CONTROL}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label={pauseLabel}
            title={pauseLabel}
            onClick={() => onPausedChange(!paused)}
            className={CONTROL}
          >
            <PauseIcon aria-hidden="true" className="size-4" fill="currentColor" />
          </button>
        </div>
      )}
    </>
  )
}
