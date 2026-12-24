import { chain, multiply, scale, translate } from './matrix.js'

// 블렌더에서 만든 오리 모델(src/assets/user-home/duck.json)을 WebGL로 그린다
// 빛과 그림자는 블렌더에서 미리 계산해 모델에 담아 왔고, 여기서는 반사광과 물에 비친 모습만 더한다

// 물 표면의 높이 (모델 좌표)
export const WATER_LEVEL = 0.34

// 점의 위치를 정하는 셰이더. c0·c1·c2는 왼쪽·가운데·오른쪽을 볼 때의 빛이고 W로 섞는다
const VERTEX_SHADER = `
attribute vec3 p, n, c0, c1, c2;
uniform mat4 M, VP;
uniform vec3 W;
uniform vec2 sway;       // 머리 깃털이 휘는 정도
uniform highp vec3 wt;   // x: 물에 비친 모습이면 1, y: 시간, z: 물 높이
varying vec3 vN, vP, vC;
void main() {
  vec3 q = p * 4.095875;
  float w = clamp((q.z - 2.3) / .3, 0., 1.);
  q.xy += sway * w * w;
  vec4 g = M * vec4(q, 1.);
  if (wt.x > .5) g.x += sin(g.z * 11. + wt.y * 2.6) * .04 * clamp(wt.z - g.z, 0., 1.);
  vP = g.xyz;
  vN = mat3(M) * n;
  vec3 c = c0 * W.x + c1 * W.y + c2 * W.z;
  vC = c * c * 2.;
  gl_Position = VP * g;
}`

// 색을 정하는 셰이더. 조명 판 세 개의 반사를 계산하고, 물에 잠긴 부분은 그리지 않는다
const FRAGMENT_SHADER = `
precision highp float;
varying vec3 vN, vP, vC;
uniform vec3 A, E;       // 재질 색, 카메라 위치
uniform vec3 mt;         // x: 거칠기, y: 금속, z: 코팅
uniform highp vec3 wt;
float panel(vec3 o, vec3 r, vec3 c, float h, float b) {
  vec3 n = normalize(vec3(0., 0., 1.2) - c);
  float d = dot(r, n);
  if (d > -.02) return 0.;
  float t = dot(c - o, n) / d;
  if (t < 0.) return 0.;
  vec3 q = o + r * t - c;
  vec3 u = normalize(cross(vec3(0., 0., 1.), n)), v = cross(n, u);
  float s = max(b * t, 1e-4);
  vec2 k = vec2(abs(dot(q, u)), abs(dot(q, v)));
  vec2 e = 1. - smoothstep(vec2(h - s), vec2(h + s), k);
  return e.x * e.y * min(1., h / (h * .5 + s));
}
vec3 tone(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  float o = x < .08 ? x - 6.25 * x * x : .04;
  c -= o;
  float p = max(c.r, max(c.g, c.b));
  if (p < .76) return c;
  float d = .24;
  float np = 1. - d * d / (p + d - .76);
  c *= np / p;
  float g = 1. - 1. / (.15 * (p - np) + 1.);
  return mix(c, vec3(np), g);
}
void main() {
  float surface = wt.z + .010 * sin(vP.x * 7. + wt.y * 2.1) + .008 * sin(vP.y * 9. - wt.y * 1.7);
  float up = (vP.z - surface) * (wt.x > .5 ? -1. : 1.);
  if (up <= 0.) discard;
  vec3 n = normalize(vN), v = normalize(E - vP);
  if (mt.z > .5 && dot(n, v) < 0.) n = -n;
  vec3 r = reflect(-v, n);
  float nv = clamp(dot(n, v), 0., 1.);
  float b = mt.x * mt.x * 1.1 + .015;
  vec3 env = vec3(.95, .93, .89) * mix(.22, .35, smoothstep(-.3, .3, r.z));
  env += vec3(1., .96, .9) * 2.56 * panel(vP, r, vec3(-3.2, -4., 5.), 3.25, b);
  env += vec3(.9, .95, 1.) * 1.2 * panel(vP, r, vec3(4., -3., 2.), 2., b);
  env += 3.9 * panel(vP, r, vec3(1.5, 4., 4.), 1.75, b);
  vec3 f0 = mix(vec3(.04), A, mt.y);
  vec3 F = f0 + (1. - f0) * pow(1. - nv, 5.) * (1. - mt.x * .85);
  float occ = smoothstep(.05, .7, vC.g);
  vec3 c = A * vC * (1. - mt.y) * (1. - F) + env * F * (1. + mt.z * .8) * mix(occ, 1., mt.z);
  c = tone(c * 1.231);
  c = mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float a = clamp(up / .012, 0., 1.);
  if (wt.x > .5) {
    a *= .42 * (1. - smoothstep(0., 1.08, up));
    c = mix(c, vec3(.80, .88, .92), .3);
  } else {
    c = mix(c, vec3(.88, .94, .97), .4 * (1. - smoothstep(0., .06, up)));
  }
  gl_FragColor = vec4(c * a, a);
}`

// 블렌더 재질과 같은 값. 순서는 duck.json의 m 번호와 같다. surface는 [거칠기, 금속, 코팅]
const MATERIALS = [
  { color: [1, 0.69, 0.14], surface: [0.5, 0, 0] }, // 노란 몸
  { color: [1, 0.3, 0.03], surface: [0.38, 0, 0] }, // 부리
  { color: [0.01, 0.01, 0.012], surface: [0.06, 0, 1] }, // 안경알
  { color: [0.09, 0.025, 0.02], surface: [0.28, 0, 0] }, // 안경테
  { color: [0.05, 0.05, 0.055], surface: [0.55, 0, 0] }, // 헤드셋
  { color: [0.02, 0.02, 0.022], surface: [0.8, 0, 0] }, // 귀 쿠션
]

// 머리와 함께 도는 부품. 나머지는 몸을 따라간다
const HEAD_PARTS = new Set(['head', 'beakU', 'beakL', 'frame', 'lens', 'headset', 'pad'])

// 카메라. 오리를 앞쪽 위에서 망원 렌즈로 내려다본다
const EYE = [0, -9, 3.9]
const VIEW_PROJECTION = (() => {
  const length = Math.hypot(8.8, -2.78)
  const forward = [0, 8.8 / length, -2.78 / length]
  const up = [0, -forward[2], forward[1]]
  const view = new Float32Array([
    1, 0, 0, 0,
    0, up[1], -forward[1], 0,
    0, up[2], -forward[2], 0,
    0, -(up[1] * EYE[1] + up[2] * EYE[2]), forward[1] * EYE[1] + forward[2] * EYE[2], 1,
  ])
  const zoom = 84 / 18
  const near = 4
  const far = 16
  const projection = new Float32Array([
    zoom, 0, 0, 0,
    0, zoom, 0, 0,
    0, 0, -(far + near) / (far - near), -1,
    0, 0, (-2 * far * near) / (far - near), 0,
  ])
  return multiply(projection, view)
})()

// 물 표면을 기준으로 위아래를 뒤집는다
const MIRROR = chain(translate(0, 0, 2 * WATER_LEVEL), scale(1, 1, -1))

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// base64 글자로 담긴 모델 데이터를 숫자 배열로 되돌린다
const decode = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0))

// 방향 값은 점마다 3바이트인데, WebGL이 빨리 읽도록 4바이트 간격으로 벌린다
function padNormals(bytes, count) {
  const source = new Int8Array(bytes.buffer)
  const padded = new Int8Array(count * 4)
  for (let i = 0; i < count; i++) padded.set(source.subarray(i * 3, i * 3 + 3), i * 4)
  return padded
}

function createProgram(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

// 오리를 그리는 함수를 만든다. WebGL을 쓸 수 없는 브라우저면 null
// parts는 duck.json 내용, size는 캔버스 한 변의 길이(px)
export function createDuckRenderer(canvas, parts, size) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true })
  const program = gl && createProgram(gl)
  if (!program) return null

  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)

  const uniform = Object.fromEntries(
    ['M', 'VP', 'W', 'sway', 'A', 'E', 'mt', 'wt'].map((name) => [name, gl.getUniformLocation(program, name)]),
  )
  const attribute = Object.fromEntries(
    ['p', 'n', 'c0', 'c1', 'c2'].map((name) => {
      const location = gl.getAttribLocation(program, name)
      gl.enableVertexAttribArray(location)
      return [name, location]
    }),
  )

  const createBuffer = (target, data) => {
    const buffer = gl.createBuffer()
    gl.bindBuffer(target, buffer)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return buffer
  }

  // duck.json의 한 칸: n 이름, m 재질 번호, v 점 개수, i 이어 그릴 점 개수, p 위치, q 방향, c 빛, x 점 순서
  const meshes = parts.map((part) => ({
    name: part.n,
    material: MATERIALS[part.m],
    count: part.i,
    position: createBuffer(gl.ARRAY_BUFFER, new Int16Array(decode(part.p).buffer)),
    normal: createBuffer(gl.ARRAY_BUFFER, padNormals(decode(part.q), part.v)),
    light: createBuffer(gl.ARRAY_BUFFER, decode(part.c)),
    index: createBuffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(decode(part.x).buffer)),
  }))

  gl.uniformMatrix4fv(uniform.VP, false, VIEW_PROJECTION)
  gl.uniform3fv(uniform.E, EYE)

  function drawMesh(mesh, matrix, { bodyYaw, headYaw, sway }) {
    // 바라보는 방향에 맞춰 미리 계산한 세 가지 빛을 섞는다
    const turn = clamp((HEAD_PARTS.has(mesh.name) ? headYaw : bodyYaw) / 0.96, -1, 1)
    gl.uniform3f(uniform.W, Math.max(0, -turn), 1 - Math.abs(turn), Math.max(0, turn))
    gl.uniformMatrix4fv(uniform.M, false, matrix)
    gl.uniform3fv(uniform.A, mesh.material.color)
    gl.uniform3fv(uniform.mt, mesh.material.surface)
    gl.uniform2fv(uniform.sway, mesh.name === 'head' ? sway : [0, 0])

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.position)
    gl.vertexAttribPointer(attribute.p, 3, gl.SHORT, true, 6, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normal)
    gl.vertexAttribPointer(attribute.n, 3, gl.BYTE, true, 4, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.light)
    for (let i = 0; i < 3; i++) gl.vertexAttribPointer(attribute[`c${i}`], 3, gl.UNSIGNED_BYTE, true, 9, i * 3)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index)
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0)
  }

  // matrices: 부품 이름별 행렬, pose: { bodyYaw, headYaw, sway }, time: 초
  return function draw(matrices, pose, time) {
    // 선명한 화면(레티나)에서는 두 배까지 크게 그린다
    const pixels = Math.round(size * Math.min(2, (window.devicePixelRatio || 1) * 1.05))
    if (canvas.width !== pixels) {
      canvas.width = pixels
      canvas.height = pixels
    }
    gl.viewport(0, 0, pixels, pixels)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    // 물에 비친 모습을 먼저 그리고, 그 위에 오리를 그린다
    gl.uniform3f(uniform.wt, 1, time, WATER_LEVEL)
    for (const mesh of meshes) drawMesh(mesh, multiply(MIRROR, matrices[mesh.name]), pose)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(uniform.wt, 0, time, WATER_LEVEL)
    for (const mesh of meshes) drawMesh(mesh, matrices[mesh.name], pose)
  }
}
