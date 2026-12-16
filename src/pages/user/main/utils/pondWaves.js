// 물결. 물 표면을 격자로 나눠 칸마다 높이를 계산하고, 기울기를 밝고 어두운 빛으로 그린다

// 물 캔버스의 높이(px). SwimmingDuck.jsx의 캔버스 높이와 같아야 한다
export const WATER_HEIGHT = 460

// 물을 비스듬히 보기 때문에 세로가 눌려 보이는 정도
const TILT = 0.3

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// stage는 물이 놓인 화면 영역, canvas는 물결을 그릴 캔버스
export function createPondWaves(stage, canvas) {
  const context = canvas.getContext('2d')
  let cols, rows, cell // 격자의 칸 수와 한 칸의 크기(px)
  let before, now // 바로 전과 지금의 물 높이
  let damp, visible // 가장자리에서 물결이 잦아드는 정도, 연못 밖을 가리는 정도
  let image
  let active = 0 // 물결이 남아 있을 시간. 잔잔해지면 계산을 쉰다

  // 화면 폭에 맞춰 격자를 새로 만든다
  function resize() {
    const width = stage.clientWidth
    if (!width || (cols && Math.abs(width / cols - cell) < 0.01)) return

    cols = Math.min(240, Math.round(width / 3)) // 좁은 화면에서는 칸을 줄여 계산을 아낀다
    cell = width / cols
    rows = Math.round(WATER_HEIGHT / TILT / cell)
    canvas.width = cols
    canvas.height = rows
    before = new Float32Array(cols * rows)
    now = new Float32Array(cols * rows)
    damp = new Float32Array(cols * rows)
    visible = new Float32Array(cols * rows)
    image = context.createImageData(cols, rows)

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x
        const edge = Math.min(x, cols - 1 - x, y, rows - 1 - y) / 16
        damp[i] = edge >= 1 ? 1 : 0.86 + 0.14 * edge
        const dx = (x * cell - width / 2) / 940
        const dy = ((y / rows) * WATER_HEIGHT - 350) / 330
        const far = clamp((Math.hypot(dx, dy) - 0.4) / 0.52, 0, 1)
        visible[i] = 1 - far * far * (3 - 2 * far)
      }
    }
  }

  // 화면 좌표 (x, y)의 물을 radius 크기로 밀어 물결을 만든다. amount가 음수면 누른다
  function push(x, y, radius, amount) {
    active = 400
    const centerX = x / cell
    const centerY = (y - (stage.clientHeight - WATER_HEIGHT)) / TILT / cell
    const r = radius / cell
    const reach = Math.ceil(r * 2.4)
    for (let row = Math.max(1, Math.floor(centerY - reach)); row < Math.min(rows - 1, centerY + reach); row++) {
      for (let col = Math.max(1, Math.floor(centerX - reach)); col < Math.min(cols - 1, centerX + reach); col++) {
        now[row * cols + col] += amount * Math.exp(-((col - centerX) ** 2 + (row - centerY) ** 2) / (r * r))
      }
    }
  }

  // 물결을 1/60초만큼 퍼뜨린다. 옆 칸과의 높이 차이가 다음 높이를 만든다
  function step() {
    if (active <= 0) return
    active -= 1
    const speed = Math.min(0.45, (165 / 60 / cell) ** 2)
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1, i = y * cols + 1; x < cols - 1; x++, i++) {
        const around = now[i - 1] + now[i + 1] + now[i - cols] + now[i + cols] - 4 * now[i]
        before[i] = (now[i] + (now[i] - before[i]) * 0.988 + speed * around) * damp[i] * 0.9985
      }
    }
    ;[before, now] = [now, before]
  }

  // 오르막은 흰빛, 내리막은 푸른 그늘로 칠한다
  function draw() {
    const pixels = image.data
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1, i = y * cols + 1; x < cols - 1; x++, i++) {
        const slope = ((now[i + 1] - now[i - 1]) * 0.55 + (now[i + cols] - now[i - cols])) * visible[i]
        const bright = slope > 0
        const p = i * 4
        pixels[p] = bright ? 255 : 78
        pixels[p + 1] = bright ? 255 : 122
        pixels[p + 2] = bright ? 255 : 152
        pixels[p + 3] = bright ? 225 * (1 - Math.exp(-slope * 9)) : 92 * (1 - Math.exp(slope * 9))
      }
    }
    context.putImageData(image, 0, 0)
  }

  resize()
  return { resize, push, step, draw }
}
