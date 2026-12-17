import { createDuckRenderer, WATER_LEVEL } from './duckRenderer.js'
import { around, chain, rotateX, rotateY, rotateZ, scale, translate } from './matrix.js'
import { createPondWaves } from './pondWaves.js'

// 오리의 움직임. 커서를 따라 헤엄치고, 고개로 커서를 보고, 누르면 꽥 하며 튀어 오른다

// 오리 캔버스 한 변의 길이(px). SwimmingDuck.jsx의 크기와 같아야 한다
export const DUCK_SIZE = 520

// 캔버스 안에서 오리가 물에 닿는 점. 이 점을 오리의 위치로 삼는다
const ANCHOR = { x: 260, y: 346 }

// 말풍선의 폭과, 오리 옆에 놓을 자리가 있는 화면 폭(px)
const BUBBLE_WIDTH = 230
const SIDE_BUBBLE_MIN = 640

// 커서가 이만큼(ms) 멈춰 있으면 혼자 떠다닌다
const IDLE_AFTER = 3500

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// 용수철처럼 목표를 따라가는 값. speed는 빠르기, damping은 작을수록 더 출렁인다
function createSpring(speed, damping, value = 0) {
  return { value, velocity: 0, speed, damping }
}

function moveSpring(spring, target, seconds) {
  const w = 2 * Math.PI * spring.speed
  spring.velocity += ((target - spring.value) * w * w - 2 * spring.damping * w * spring.velocity) * seconds
  spring.value += spring.velocity * seconds
}

// 장면을 시작하고 { quack, stop }을 돌려준다. WebGL을 쓸 수 없으면 null
// stage: 전체 영역, duck: 오리 버튼, canvas: 오리 캔버스, shadow: 물 위 그림자, water: 물결 캔버스,
// bubble: 말풍선 자리, parts: duck.json 내용
export function startDuckScene({ stage, duck, canvas, shadow, water, bubble, parts }) {
  const draw = createDuckRenderer(canvas, parts, DUCK_SIZE)
  if (!draw) return null

  // 움직임 줄이기 설정이면 헤엄과 물결을 끄고 제자리에서 고개만 돌린다
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const waves = calm ? null : createPondWaves(stage, water)

  const springs = {
    headYaw: createSpring(1.4, 0.72),
    headPitch: createSpring(1.6, 0.7),
    headRoll: createSpring(1.3, 0.6),
    bodyYaw: createSpring(0.62, 0.8, 0.3),
    bodyPitch: createSpring(1, 0.5),
    bodyRoll: createSpring(0.9, 0.45),
    swayX: createSpring(3.2, 0.2),
    swayY: createSpring(3.2, 0.2),
    squash: createSpring(3.1, 0.26),
    hop: createSpring(1.4, 0.4),
    beak: createSpring(6, 0.55),
    glasses: createSpring(4, 0.3),
    flap: createSpring(5, 0.4),
  }

  // 오리가 다닐 수 있는 위아래 범위
  const swimRange = () => [stage.clientHeight * 0.72, stage.clientHeight * 0.87]

  // 화면 양옆에서 이만큼은 떨어져서 헤엄친다
  const sideMargin = () => Math.min(190, stage.clientWidth / 2)

  let x = stage.clientWidth / 2
  let y = swimRange()[1] - 20
  let speedX = 0
  let speedY = 0
  let side = 1 // 마지막으로 헤엄친 쪽. 오른쪽 1, 왼쪽 -1
  let paddle = 0 // 발로 물을 차는 박자
  let size = 1 // 화면 아래쪽(가까이)일수록 커진다
  let cursor = { x, y: y - 200, movedAt: -Infinity }
  let mouthTimes = [] // 부리를 벌릴 시각들
  let hopAt = 0 // 튀어 오를 시각. 0이면 예정 없음
  let inAir = false
  let waveTime = 0

  // 한 번 그릴 시간(seconds)만큼 오리를 움직인다
  function update(ms, seconds) {
    const time = ms / 1000
    const idle = ms - cursor.movedAt > IDLE_AFTER
    const width = stage.clientWidth
    const [top, bottom] = swimRange()
    const margin = sideMargin()

    if (hopAt && ms > hopAt) {
      hopAt = 0
      springs.hop.velocity += 8
      springs.squash.velocity -= 5
    }
    const mouthOpen = mouthTimes.some((start) => ms > start && ms < start + 130) ? 1 : 0

    const goalX = clamp(cursor.x + (idle ? Math.sin(time * 0.35) * 130 : 0), margin, width - margin)
    const goalY = clamp(cursor.y + (idle ? Math.sin(time * 0.27 + 1) * 30 : 0), top, bottom)

    // 시간이 길면 잘게 나눠 계산해야 용수철이 튀지 않는다
    const steps = Math.max(1, Math.ceil(seconds / 0.008))
    const dt = seconds / steps
    for (let i = 0; i < steps; i++) {
      // 발을 찰 때마다 조금씩 나아가고, 목표에 가까워지면 천천히 멈춘다
      const dx = goalX - x
      const dy = goalY - y
      const distance = Math.hypot(dx, dy) || 1
      paddle += dt * (2.2 + Math.hypot(speedX, speedY) * 0.022)
      const want = calm ? 0 : Math.min(360, distance * 1.5) * (1 + 0.22 * Math.sin(paddle * 2))
      speedX += ((dx / distance) * want - speedX) * 2.1 * dt
      speedY += ((dy / distance) * want * 0.7 - speedY) * 2.1 * dt
      x += speedX * dt
      y += speedY * dt

      const effort = Math.min(1, Math.hypot(speedX, speedY) / 260)
      if (Math.abs(speedX) > 30) side = Math.sign(speedX)

      // 몸은 헤엄치는 쪽으로, 머리는 커서 쪽으로 돌린다
      const heading = (speedX / (Math.abs(speedX) + 70)) * (1 - clamp(speedY / 400, -0.2, 0.3))
      const resting = side * 0.28 * (1 - Math.min(1, Math.abs(speedX) / 60))
      const { headYaw, headPitch, bodyYaw } = springs
      moveSpring(bodyYaw, heading + resting + Math.sin(paddle) * 0.05 * effort, dt)

      const lookX = clamp((cursor.x - x) / (width * 0.3), -1, 1) * 0.8
      const lookY = clamp((cursor.y - (y - 190 * size)) / 420, -1, 1)
      const headGoal = idle
        ? bodyYaw.value + Math.sin(time * 0.6) * 0.35
        : clamp(clamp(lookX, bodyYaw.value - 0.75, bodyYaw.value + 0.75), -1.02, 1.02)
      moveSpring(headYaw, headGoal, dt)
      const pitchGoal = idle ? Math.sin(time * 0.43) * 0.05 : lookY * (lookY > 0 ? 0.2 : 0.17)
      moveSpring(headPitch, pitchGoal - mouthOpen * 0.1, dt)
      moveSpring(springs.headRoll, (headYaw.value - bodyYaw.value) * 0.12 - headYaw.velocity * 0.03, dt)
      moveSpring(springs.bodyPitch, -effort * 0.07, dt)
      moveSpring(springs.bodyRoll, bodyYaw.velocity * 0.05 + Math.sin(paddle) * 0.05 * effort, dt)
      moveSpring(springs.swayX, clamp(-headYaw.velocity * 0.05 - speedX * 0.0002, -0.16, 0.16), dt)
      moveSpring(springs.swayY, clamp(headPitch.velocity * 0.05, -0.12, 0.12), dt)
      moveSpring(springs.beak, mouthOpen * 0.42, dt)
      for (const spring of [springs.squash, springs.hop, springs.glasses, springs.flap]) moveSpring(spring, 0, dt)
    }

    size = 0.76 + 0.28 * clamp((y - top) / (bottom - top), 0, 1)
    if (waves) updateWaves(time, seconds)
  }

  // 오리가 지나간 자리와 떨어진 자리에 물결을 만든다
  function updateWaves(time, seconds) {
    const height = springs.hop.value
    if (inAir && height < 0.03) waves.push(x, y, 64 * size, -0.85)
    inAir = height > 0.08 || (inAir && height >= 0.03)

    // 화면이 느려도 물결의 빠르기가 같도록 1/60초씩 나눠 계산한다
    waveTime = Math.min(waveTime + seconds, 0.06)
    for (; waveTime >= 1 / 60; waveTime -= 1 / 60) {
      const speed = Math.hypot(speedX, speedY)
      if (speed > 14) {
        const amount = 0.03 * Math.min(1, speed / 260) * (1 + 0.5 * Math.sin(paddle * 2))
        const forwardX = speedX / speed
        const forwardY = speedY / speed
        waves.push(x + forwardX * 60 * size, y + forwardY * 18 * size, 27 * size, amount)
        waves.push(x - forwardX * 56 * size, y - forwardY * 17 * size, 27 * size, -amount)
      }
      waves.push(x, y, 70 * size, Math.cos(time * 3.4) * 0.0024)
      waves.step()
    }
  }

  // 지금 자세에 맞는 부품별 행렬
  function getMatrices(time) {
    const { headYaw, headPitch, headRoll, bodyYaw, bodyPitch, bodyRoll, squash, hop, beak, glasses, flap } = springs
    const effort = Math.min(1, Math.hypot(speedX, speedY) / 260)
    const bob = calm ? 0 : Math.sin(time * 1.7) * 0.022 + Math.sin(time * 2.9 + 1) * 0.01
    const rock = calm ? 0 : Math.sin(time * 1.25) * 0.018
    const tip = calm ? 0 : Math.sin(time * 1.5 + 0.7) * 0.014
    const nod = Math.sin(paddle * 2) * effort
    const press = clamp(squash.value, -0.5, 0.6)

    const body = chain(
      translate(0, 0, bob + hop.value),
      around(
        [0, 0.05, WATER_LEVEL],
        chain(
          rotateZ(bodyYaw.value),
          rotateY(bodyRoll.value + rock),
          rotateX(bodyPitch.value + tip),
          scale(1 + press * 0.16, 1 + press * 0.16, 1 - press * 0.28),
        ),
      ),
    )
    const head = chain(
      body,
      translate(0, -nod * 0.035, 0),
      around(
        [0, -0.05, 1.16],
        chain(
          rotateZ(headYaw.value - bodyYaw.value),
          rotateY(headRoll.value - bodyRoll.value * 0.7),
          rotateX(headPitch.value - bodyPitch.value * 0.7 + nod * 0.025),
        ),
      ),
    )
    const wing = (dir) => {
      const lift = Math.abs(flap.value) * 0.9 + Math.max(0, hop.value) * 0.8
      const stroke = Math.max(0, dir * Math.sin(paddle)) * 0.05 * effort
      return chain(
        body,
        around(
          [dir * 0.62, -0.2, 0.9],
          chain(rotateY(-dir * (lift + stroke)), rotateX(Math.sin(paddle + dir) * 0.03 * effort)),
        ),
      )
    }
    const sunglasses = chain(
      head,
      translate(0, 0, glasses.value * 0.5),
      around([0, -0.5, 1.9], rotateX(glasses.value * 0.5)),
    )

    return {
      body,
      head,
      headset: head,
      pad: head,
      wingL: wing(-1),
      wingR: wing(1),
      beakU: chain(head, around([0, -0.5, 1.52], rotateX(-beak.value * 0.35))),
      beakL: chain(head, around([0, -0.5, 1.46], rotateX(beak.value))),
      frame: sunglasses,
      lens: sunglasses,
    }
  }

  // 말풍선은 오리 옆에 둔다. 화면이 좁으면 머리 위 가운데에 둔다
  function placeBubble() {
    const width = stage.clientWidth
    const gap = 110 * size
    let left = (width - BUBBLE_WIDTH) / 2
    let top = y - 268 * size - 76
    if (width >= SIDE_BUBBLE_MIN) {
      const noRoom = x + gap + BUBBLE_WIDTH + 10 > width
      left = noRoom ? x - gap - BUBBLE_WIDTH : x + gap
      top = y - 250 * size
    }
    bubble.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`
  }

  function render(ms) {
    const time = calm ? 0 : ms / 1000
    const { hop, headYaw, bodyYaw, swayX, swayY } = springs

    const position = `translate(${(x - ANCHOR.x * size).toFixed(2)}px, ${(y - ANCHOR.y * size).toFixed(2)}px) scale(${size.toFixed(4)})`
    duck.style.transform = position
    shadow.style.transform = position
    shadow.style.opacity = 1 - clamp(hop.value * 2, 0, 0.8) // 튀어 오르면 그림자가 옅어진다
    placeBubble()

    waves?.draw()
    const pose = { bodyYaw: bodyYaw.value, headYaw: headYaw.value, sway: [swayX.value, swayY.value] }
    draw(getMatrices(time), pose, time)
  }

  const listeners = new AbortController()
  const { signal } = listeners
  window.addEventListener(
    'pointermove',
    (e) => {
      const box = stage.getBoundingClientRect()
      cursor = { x: e.clientX - box.left, y: e.clientY - box.top, movedAt: performance.now() }
    },
    { signal },
  )
  window.addEventListener(
    'resize',
    () => {
      // 창이 좁아지거나 휴대폰을 돌렸을 때 오리가 화면 밖에 남지 않게 안으로 옮긴다
      x = clamp(x, sideMargin(), stage.clientWidth - sideMargin())
      y = clamp(y, ...swimRange())
      waves?.resize()
    },
    { signal },
  )

  // 화면에서 안 보일 때는 그리지 않는다
  let visible = true
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  observer.observe(stage)

  let last = performance.now()
  let frameId = requestAnimationFrame(function loop(ms) {
    const seconds = clamp((ms - last) / 1000, 0.001, 0.05)
    last = ms
    if (visible) {
      update(ms, seconds)
      render(ms)
    }
    frameId = requestAnimationFrame(loop)
  })
  render(last)

  return {
    // 움츠렸다가 튀어 오르며 부리를 두 번 벌린다
    quack() {
      const ms = performance.now()
      cursor.movedAt = ms
      if (calm) return
      springs.squash.velocity += 4.2
      springs.glasses.velocity += 1.6
      springs.flap.velocity += 16
      mouthTimes = [ms + 60, ms + 300]
      hopAt = ms + 110
      waves.push(x, y, 60 * size, -0.55)
    },
    stop() {
      cancelAnimationFrame(frameId)
      observer.disconnect()
      listeners.abort()
    },
  }
}
