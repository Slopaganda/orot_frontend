import * as THREE from 'three'
import { createSkyLayers } from './skyLayers.js'
import { createStarField } from './starField.js'

const FOV = 54
// 1초에 앞으로 나아가는 거리
const SPEED = 8.4
// 커서를 화면 끝에 두었을 때 1초에 도는 최대 각도
const MAX_TURN = THREE.MathUtils.degToRad(13)
// 화면 가운데 이 범위 안의 커서는 무시한다
const DEAD_ZONE = 0.045
// 한 프레임에 넘어가는 최대 시간(초). 탭이 오래 멈췄다 돌아와도 튀지 않게 한다
const MAX_STEP = 0.08
// 성운 구름이 나타나는 데 걸리는 시간(초)
const CLOUD_FADE_TIME = 1.3
// 처음 방향으로 되돌아가는 데 걸리는 시간(초)
const RESET_TIME = 0.8

// 별 사이를 날아가는 우주 장면을 시작하고 { setPaused, resetView, stop }을 돌려준다
// - stage: 크기와 커서 위치의 기준이 되는 요소
// - sky: 성운 그림을 넣을 요소
// - canvas: 별을 그릴 캔버스
export function createSpaceScene({ stage, sky, canvas }) {
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.08, 500)
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
  const scene = new THREE.Scene()
  const skyLayers = createSkyLayers(sky)

  let paused = false
  let time = 0
  let last = performance.now()
  let dirty = true
  let perspective = 1
  let cloudStart = Infinity
  let frame = 0

  const stars = createStarField(scene, () => {
    cloudStart = paused ? time - CLOUD_FADE_TIME : time
    dirty = true
  })

  let renderer = null
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.setClearColor(0x000000, 0)
  } catch {
    // WebGL을 못 쓰는 기기에서는 별 없이 성운 그림만 보인다
  }

  // 커서 방향(target)으로 서서히(smoothed) 방향을 튼다
  const target = new THREE.Vector2()
  const smoothed = new THREE.Vector2()
  const axis = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  const placedQuaternion = new THREE.Quaternion()
  const home = new THREE.Quaternion()
  const resetFrom = new THREE.Quaternion()
  let resetLeft = 0

  const aim = (x, y) => {
    target.set(x, y)
    const strength = Math.max(0, (target.length() - DEAD_ZONE) / (1 - DEAD_ZONE))
    target.setLength(MAX_TURN * Math.pow(strength, 1.45))
  }

  const fly = (step) => {
    if (resetLeft > 0) {
      resetLeft = Math.max(0, resetLeft - step)
      const progress = THREE.MathUtils.smoothstep(1 - resetLeft / RESET_TIME, 0, 1)
      camera.quaternion.slerpQuaternions(resetFrom, home, progress)
      camera.translateZ(-SPEED * step)
      return
    }
    const lag = target.lengthSq() ? 0.42 : 0.32
    const follow = -Math.expm1(-step / lag)
    const caught = lag * follow
    axis.set(target.y * (step - caught) + smoothed.y * caught, -target.x * (step - caught) - smoothed.x * caught, 0)
    smoothed.lerp(target, follow)
    const angle = axis.length()
    if (angle > 1e-10) camera.quaternion.multiply(turn.setFromAxisAngle(axis.normalize(), angle)).normalize()
    camera.translateZ(-SPEED * step)
  }

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = stage
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    perspective = height / (2 * tanHalfFov)

    const pixelRatio = Math.min(devicePixelRatio || 1, 1.6)
    renderer?.setPixelRatio(pixelRatio)
    renderer?.setSize(width, height, false)
    stars.setFocal((height * pixelRatio) / (2 * tanHalfFov))

    skyLayers.resize(height)
    skyLayers.place(camera, perspective)
    dirty = true
  }

  const tick = (now) => {
    const step = THREE.MathUtils.clamp((now - last) / 1000, 0, MAX_STEP)
    last = now
    if (!document.hidden && (!paused || dirty)) {
      if (!paused) {
        time += step
        fly(step)
      }
      camera.updateMatrixWorld()
      if (!placedQuaternion.equals(camera.quaternion)) {
        skyLayers.place(camera, perspective)
        placedQuaternion.copy(camera.quaternion)
      }
      if (renderer) {
        stars.update(camera, time, THREE.MathUtils.smoothstep(time - cloudStart, 0, CLOUD_FADE_TIME))
        renderer.render(scene, camera)
      }
      dirty = false
    }
    frame = requestAnimationFrame(tick)
  }

  const controller = new AbortController()
  const { signal } = controller
  window.addEventListener(
    'pointermove',
    (event) => {
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      aim((2 * (event.clientX - rect.left)) / rect.width - 1, 1 - (2 * (event.clientY - rect.top)) / rect.height)
    },
    { passive: true, signal },
  )
  window.addEventListener('pointerout', (event) => event.relatedTarget || aim(0, 0), { signal })
  window.addEventListener('blur', () => aim(0, 0), { signal })
  document.addEventListener('visibilitychange', () => (last = performance.now()), { signal })

  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  resize()
  frame = requestAnimationFrame(tick)

  return {
    setPaused(value) {
      paused = value
      dirty = true
    },

    // 처음 바라보던 방향으로 되돌린다. 멈춰 있거나 모션 줄이기 설정이면 바로 바뀐다
    resetView() {
      target.set(0, 0)
      smoothed.set(0, 0)
      if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        camera.quaternion.copy(home)
        resetLeft = 0
        dirty = true
        return
      }
      resetFrom.copy(camera.quaternion)
      resetLeft = RESET_TIME
    },

    stop() {
      cancelAnimationFrame(frame)
      controller.abort()
      observer.disconnect()
      stars.dispose()
      renderer?.dispose()
      sky.replaceChildren()
    },
  }
}
