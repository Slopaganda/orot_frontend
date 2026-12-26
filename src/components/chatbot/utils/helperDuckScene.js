import { createDuckRenderer } from '../../../pages/user/main/utils/duckRenderer.js'
import { around, chain, rotateX, rotateY, rotateZ } from '../../../pages/user/main/utils/matrix.js'

// 마이크를 쓴 오리. 제자리에서 고개로만 커서를 보고, talk()을 부르면 부리를 움직인다
// 메인 화면의 오리(duckScene.js)와 그리는 코드를 같이 쓰고, 움직임만 따로 둔다

// 오리 캔버스 한 변의 길이(px). HelperDuck.jsx의 크기와 같아야 한다
const DUCK_SIZE = 426

// 캔버스 위쪽에서 오리 얼굴까지의 거리(px). 이 점을 기준으로 커서의 위아래를 본다
const FACE_Y = 128

// 커서가 이만큼(ms) 멈춰 있으면 정면을 본다
const IDLE_AFTER = 6000

// 부리를 벌리는 시각들과 한 번 벌리는 시간(ms)
const TALK_TIMES = [40, 230, 390, 640, 800, 1010, 1290]
const MOUTH_OPEN_TIME = 130

const BODY_YAW = -0.2

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// 용수철처럼 목표를 따라가는 값. speed는 빠르기, damping은 작을수록 더 출렁인다
const createSpring = (speed, damping, value = 0) => ({ value, velocity: 0, speed, damping })

function moveSpring(spring, target, seconds) {
  const w = 2 * Math.PI * spring.speed
  spring.velocity += ((target - spring.value) * w * w - 2 * spring.damping * w * spring.velocity) * seconds
  spring.value += spring.velocity * seconds
}

// 장면을 시작하고 { talk, stop }을 돌려준다. WebGL을 쓸 수 없으면 null
export function startHelperDuckScene(canvas, parts) {
  const draw = createDuckRenderer(canvas, parts, DUCK_SIZE)
  if (!draw) return null

  // 움직임 줄이기 설정이면 부리와 물결을 멈추고 고개만 돌린다
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const yaw = createSpring(1.4, 0.72, BODY_YAW)
  const pitch = createSpring(1.6, 0.7)
  const roll = createSpring(1.3, 0.6)
  const swayX = createSpring(3.2, 0.2)
  const swayY = createSpring(3.2, 0.2)
  const beak = createSpring(6, 0.55)

  let cursor = { x: 0, y: 0, movedAt: -Infinity }
  let talkedAt = -Infinity

  function update(ms, seconds) {
    const idle = ms - cursor.movedAt > IDLE_AFTER
    const mouthOpen = TALK_TIMES.some((wait) => ms > talkedAt + wait && ms < talkedAt + wait + MOUTH_OPEN_TIME) ? 1 : 0

    const lookX = clamp(cursor.x / 126, -1, 1) * 0.8
    const lookY = clamp(cursor.y / 420, -1, 1)
    const yawGoal = idle ? -0.12 : clamp(lookX, BODY_YAW - 0.75, BODY_YAW + 0.75)
    const pitchGoal = idle ? 0 : lookY * (lookY > 0 ? 0.2 : 0.17)

    // 시간이 길면 잘게 나눠 계산해야 용수철이 튀지 않는다
    const steps = Math.max(1, Math.ceil(seconds / 0.008))
    const dt = seconds / steps
    for (let i = 0; i < steps; i++) {
      moveSpring(yaw, yawGoal, dt)
      moveSpring(pitch, pitchGoal - mouthOpen * 0.1, dt)
      moveSpring(roll, (yaw.value - BODY_YAW) * 0.12 - yaw.velocity * 0.03, dt)
      moveSpring(swayX, clamp(-yaw.velocity * 0.05, -0.16, 0.16), dt)
      moveSpring(swayY, clamp(pitch.velocity * 0.05, -0.12, 0.12), dt)
      moveSpring(beak, mouthOpen * 0.42, dt)
    }
  }

  function render(ms) {
    const body = rotateZ(BODY_YAW)
    const head = chain(
      body,
      around(
        [0, -0.05, 1.16],
        chain(rotateZ(yaw.value - BODY_YAW), rotateY(roll.value), rotateX(pitch.value)),
      ),
    )
    const matrices = {
      body,
      wingL: body,
      wingR: body,
      head,
      headset: head,
      pad: head,
      frame: head,
      lens: head,
      beakU: chain(head, around([0, -0.5, 1.52], rotateX(-beak.value * 0.35))),
      beakL: chain(head, around([0, -0.5, 1.46], rotateX(beak.value))),
    }
    const pose = { bodyYaw: BODY_YAW, headYaw: yaw.value, sway: [swayX.value, swayY.value] }
    draw(matrices, pose, calm ? 0 : ms / 1000)
  }

  const listeners = new AbortController()
  window.addEventListener(
    'pointermove',
    (e) => {
      const box = canvas.getBoundingClientRect()
      cursor = {
        x: e.clientX - (box.left + box.width / 2),
        y: e.clientY - (box.top + FACE_Y),
        movedAt: performance.now(),
      }
    },
    { signal: listeners.signal },
  )

  let last = performance.now()
  let frameId = requestAnimationFrame(function loop(ms) {
    update(ms, clamp((ms - last) / 1000, 0.001, 0.05))
    last = ms
    render(ms)
    frameId = requestAnimationFrame(loop)
  })
  render(last)

  return {
    talk() {
      if (!calm) talkedAt = performance.now()
    },
    stop() {
      cancelAnimationFrame(frameId)
      listeners.abort()
    },
  }
}
