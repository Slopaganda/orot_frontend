import { createDuckRenderer } from '../../../pages/user/main/utils/duckRenderer.js'
import { around, chain, rotateX, rotateY, rotateZ } from '../../../pages/user/main/utils/matrix.js'

// 마이크를 쓴 오리. 제자리에서 고개로만 커서를 보고, talk()을 부르면 부리를 움직인다
// 큰 창(still)에서는 고개와 물에 비친 모습도 멈추고, 말할 때만 부리를 조금 움직인다
// 메인 화면의 오리(duckScene.js)와 그리는 코드를 같이 쓰고, 움직임만 따로 둔다

// 캔버스 위쪽에서 오리 얼굴까지의 거리(px). 이 점을 기준으로 커서의 위아래를 본다
const FACE_Y = 128

// 커서가 이만큼(ms) 멈춰 있으면 정면을 본다
const IDLE_AFTER = 6000

// 부리를 벌리는 시각들과 한 번 벌리는 시간(ms)
const TALK_TIMES = [40, 230, 390, 640, 800, 1010, 1290]
const MOUTH_OPEN_TIME = 130

// 다 말하고 부리가 멈출 때까지의 시간(ms)
const TALK_LENGTH = 2500

// 되돌리기를 누른 뒤 앞을 보고 있는 시간(ms)
const FRONT_TIME = 1500

const BODY_YAW = -0.2
const FRONT_YAW = -0.12

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// 용수철처럼 목표를 따라가는 값. speed는 빠르기, damping은 작을수록 더 출렁인다
const createSpring = (speed, damping, value = 0) => ({ value, velocity: 0, speed, damping })

function moveSpring(spring, target, seconds) {
  const w = 2 * Math.PI * spring.speed
  spring.velocity += ((target - spring.value) * w * w - 2 * spring.damping * w * spring.velocity) * seconds
  spring.value += spring.velocity * seconds
}

// 장면을 시작하고 { talk, setPaused, resetView, stop }을 돌려준다. WebGL을 쓸 수 없으면 null
export function startHelperDuckScene(canvas, parts, { still = false } = {}) {
  const draw = createDuckRenderer(canvas, parts, canvas.clientWidth)
  if (!draw) return null

  // 움직임 줄이기 설정이면 부리와 물결을 멈추고 고개만 돌린다
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const yaw = createSpring(1.4, 0.72, still ? FRONT_YAW : BODY_YAW)
  const pitch = createSpring(1.6, 0.7)
  const roll = createSpring(1.3, 0.6)
  const swayX = createSpring(3.2, 0.2)
  const swayY = createSpring(3.2, 0.2)
  const beak = createSpring(6, 0.55)

  let cursor = { x: 0, y: 0, movedAt: -Infinity }
  let talkedAt = -Infinity
  let held = null // 정지했을 때의 고개 방향과 물결 시각 { yaw, pitch, time }
  let frontUntil = 0 // 되돌린 뒤 이 시각까지는 앞을 본다

  function update(ms, seconds) {
    const idle = still || ms < frontUntil || ms - cursor.movedAt > IDLE_AFTER
    const mouthOpen = TALK_TIMES.some((wait) => ms > talkedAt + wait && ms < talkedAt + wait + MOUTH_OPEN_TIME) ? 1 : 0

    const lookX = clamp(cursor.x / 126, -1, 1) * 0.8
    const lookY = clamp(cursor.y / 420, -1, 1)
    const lookYaw = idle ? FRONT_YAW : clamp(lookX, BODY_YAW - 0.75, BODY_YAW + 0.75)
    const lookPitch = idle ? 0 : lookY * (lookY > 0 ? 0.2 : 0.17)
    const yawGoal = held ? held.yaw : lookYaw
    const pitchGoal = held ? held.pitch : lookPitch - (still ? 0 : mouthOpen * 0.1)

    // 시간이 길면 잘게 나눠 계산해야 용수철이 튀지 않는다
    const steps = Math.max(1, Math.ceil(seconds / 0.008))
    const dt = seconds / steps
    for (let i = 0; i < steps; i++) {
      moveSpring(yaw, yawGoal, dt)
      moveSpring(pitch, pitchGoal, dt)
      moveSpring(roll, (yaw.value - BODY_YAW) * 0.12 - yaw.velocity * 0.03, dt)
      moveSpring(swayX, clamp(-yaw.velocity * 0.05, -0.16, 0.16), dt)
      moveSpring(swayY, clamp(pitch.velocity * 0.05, -0.12, 0.12), dt)
      moveSpring(beak, mouthOpen * (still ? 0.14 : 0.42), dt)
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
    draw(matrices, pose, calm || still ? 0 : (held?.time ?? ms / 1000))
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

  const startedAt = performance.now()
  let last = startedAt
  let frameId = requestAnimationFrame(function loop(ms) {
    // 가만히 있는 오리는 달라지는 것이 없으므로, 처음 나올 때와 말할 때만 그린다
    if (!still || ms - Math.max(startedAt, talkedAt) < TALK_LENGTH) {
      update(ms, clamp((ms - last) / 1000, 0.001, 0.05))
      render(ms)
    }
    last = ms
    frameId = requestAnimationFrame(loop)
  })
  render(last)

  return {
    talk() {
      if (!calm) talkedAt = performance.now()
    },
    // 정지하면 지금 보는 쪽에서 멈춘다
    setPaused(paused) {
      held = paused ? { yaw: yaw.value, pitch: pitch.value, time: performance.now() / 1000 } : null
    },
    // 고개를 앞으로 돌린다. 커서가 다시 움직일 때까지 앞을 본다
    resetView() {
      cursor.movedAt = -Infinity
      frontUntil = performance.now() + FRONT_TIME
      if (held) held = { ...held, yaw: FRONT_YAW, pitch: 0 }
    },
    stop() {
      cancelAnimationFrame(frameId)
      listeners.abort()
    },
  }
}
