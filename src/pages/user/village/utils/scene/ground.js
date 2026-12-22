import * as THREE from 'three'
import { GRASS_DARK, GRASS_DEEP, GRASS_LIGHT, SAND_COLOR } from '../colors.js'
import { getHeight, ROAD_SIDE } from './terrain.js'

// 한 칸의 길이. 3D 공간에서 쓰는 단위다
export const CELL = 4

// 자리(p)마다 0~1 사이의 부드러운 무늬 값을 주는 셰이더 함수
export const NOISE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`

// 그림 파일 없이 풀밭을 그린다. r은 자리를 비스듬히 돌린 값이라 무늬가 줄 맞춰 보이지 않는다
// - patchy: 밝은 초록과 진한 초록의 얼룩, blade: 짧은 붓질 같은 풀잎, clover: 드문드문 뭉친 토끼풀
// - 내 땅(half_ 안쪽)보다 바깥을 조금 진하게 칠해 경계가 보인다
// - 개울가와 다리로 가는 오솔길은 모래로, 구름 그림자는 천천히 흘러가게 칠한다
const GRASS = `
vec2 w = vWorld.xz;
vec2 r = mat2(.8, .6, -.6, .8) * w;
float patchy = smoothstep(.22, .8, noise(r * .27) * .6 + noise(w * .71 + 5.) * .4);
vec3 grass = mix(diffuse, lightGrass, patchy);
float blade = noise(vec2(r.x * 16., r.y * 4.5)) * .55 + noise(vec2(w.x * 21., w.y * 7.)) * .45;
grass *= .9 + .2 * smoothstep(.25, .8, blade);
float clover = smoothstep(.62, .76, noise(r * .9 + 17.)) * smoothstep(.45, .7, noise(w * 7.));
grass = mix(grass, deepGrass, clover * .28);
float outside = max(abs(w.x), abs(w.y)) - half_;
grass = mix(grass, grass * vec3(.84, .93, .84), smoothstep(-.1, 1.6, outside + (noise(w * .9) - .5) * 1.6));
float sand = smoothstep(.02, -.2, vWorld.y + (noise(w * 2.3) - .5) * .16);
grass = mix(grass, sandColor * (.92 + .16 * noise(w * 9.)) * (1. - .35 * smoothstep(-.3, -.8, vWorld.y)), sand);
float trail = abs(w.y - trailZ - sin(w.x * .32 + half_ * .32) * .5) + (noise(w * 1.4) - .5) * .7;
float path = smoothstep(1.05, .6, trail) * step(w.x, -half_ - .1) * smoothstep(-half_ - 38., -half_ - 24., w.x);
grass = mix(grass, sandColor * (.86 + .2 * noise(w * 6.)), path * .85);
float cloud = smoothstep(.52, .78, noise(w * .045 + time * vec2(.018, .008)) * .75 + noise(w * .13 + time * .03) * .25);
grass *= 1. - cloud * vec3(.17, .13, .08);
diffuseColor.rgb = grass;`

// 땅을 나누는 줄의 자리. 내 땅 둘레는 촘촘하게, 멀리는 듬성듬성 나눈다
// - roads: 마을 밖으로 나가는 길의 자리 목록. 길가가 평평하도록 길 양옆에도 줄을 넣는다
function getLines(half, roads) {
  const lines = []
  for (let line = 0; line < half; line += 2) lines.push(line)
  for (let line = half; line < half + 16; line += 0.8) lines.push(line)
  for (let line = half + 16, step = 1.5; line < 200; line += step, step *= 1.16) lines.push(line)
  lines.push(200)
  const sides = roads.flatMap((road) => [road - ROAD_SIDE, road + ROAD_SIDE])
  return [...new Set([...lines, ...lines.slice(1).map((line) => -line), ...sides])].sort((a, b) => a - b)
}

// 높낮이가 있는 땅의 모양
function createGroundGeometry(half, exits) {
  const [linesX, linesZ] = [1, 0].map((axis) =>
    getLines(
      half,
      exits.filter(({ side }) => side % 2 === axis).map(({ line }) => line),
    ),
  )
  const count = linesX.length
  const positions = []
  const normals = []
  const index = []

  linesZ.forEach((z, row) => {
    linesX.forEach((x, column) => {
      positions.push(x, getHeight(x, z, half, exits), z)

      // 양옆의 높이 차이로 기울기를 잰다
      const slopeX = getHeight(x - 0.4, z, half, exits) - getHeight(x + 0.4, z, half, exits)
      const slopeZ = getHeight(x, z - 0.4, half, exits) - getHeight(x, z + 0.4, half, exits)
      normals.push(...new THREE.Vector3(slopeX, 0.8, slopeZ).normalize())

      if (!row || !column) return
      const corner = row * count + column
      index.push(corner - count - 1, corner - 1, corner, corner - count - 1, corner, corner - count)
    })
  })

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setIndex(index)
  return geometry
}

// 땅. 내 땅과 바깥 풀밭을 한 장으로 깐다
// - landSize: 내 땅 한 변의 칸 수 (5, 7, 10, 14), time: 흐른 시간(초)
// - exits: 마을을 드나드는 곳 목록
export function createGround(landSize, time, exits) {
  const half = (landSize * CELL) / 2
  const material = new THREE.MeshStandardMaterial({ color: GRASS_DARK, roughness: 0.95 })

  // 오솔길의 자리. 없으면 보이지 않을 만큼 멀리 둔다
  const trail = exits.find(({ hasRoad }) => !hasRoad)?.line ?? 1000

  // three가 만든 셰이더에 풀밭 무늬를 끼워 넣는다
  material.onBeforeCompile = (shader) => {
    shader.uniforms.half_ = { value: half }
    shader.uniforms.trailZ = { value: trail }
    shader.uniforms.time = time
    shader.uniforms.lightGrass = { value: new THREE.Color(GRASS_LIGHT) }
    shader.uniforms.deepGrass = { value: new THREE.Color(GRASS_DEEP) }
    shader.uniforms.sandColor = { value: new THREE.Color(SAND_COLOR) }
    shader.vertexShader = `varying vec3 vWorld;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.)).xyz;',
    )
    shader.fragmentShader =
      `varying vec3 vWorld; uniform float half_, trailZ, time; uniform vec3 lightGrass, deepGrass, sandColor;${NOISE}\n${shader.fragmentShader}`.replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n{${GRASS}\n}`,
      )
  }

  // 끝은 안개에 가려서 보이지 않는다
  const ground = new THREE.Mesh(createGroundGeometry(half, exits), material)
  ground.receiveShadow = true
  return ground
}
