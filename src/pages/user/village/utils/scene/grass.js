import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { FLOWER_COLORS, STEM_COLOR, TUFT_COLORS } from '../colors.js'
import { CELL } from './ground.js'
import { GRASSY_MODELS } from './items.js'

// 늘 같은 순서로 나오는 0~1 난수. 다시 들어와도 풀과 꽃이 같은 자리에 있다
function createRandom(seed) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

// 풀포기 하나. 휘어진 잎 여섯 장이고, 밑동은 어둡고 끝은 밝다
function createTuftGeometry() {
  const positions = []
  const normals = []
  const colors = []

  for (let i = 0; i < 6; i++) {
    const angle = i * 1.05 + (i % 2) * 0.4
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)
    const height = [0.2, 0.15, 0.24, 0.17, 0.21, 0.14][i]
    const bend = 0.05 + (i % 3) * 0.025

    // 잎의 한 점. t는 밑동 0에서 끝 1, side는 왼쪽 -1과 오른쪽 1
    const point = (t, side) => {
      const reach = 0.02 + bend * t * t * 1.5
      const width = 0.019 * side * (1 - t)
      return [dx * reach - dz * width, height * t * (1 - 0.12 * t), dz * reach + dx * width]
    }

    // 점 다섯 개를 삼각형 세 개로 잇는다
    const points = [point(0, -1), point(0, 1), point(0.55, -1), point(0.55, 1), point(1, 0)]
    for (const index of [0, 1, 3, 0, 3, 2, 2, 3, 4]) {
      const bright = index < 2 ? 0.72 : index < 4 ? 0.95 : 1.16
      positions.push(...points[index])
      normals.push(dx * 0.25, 0.95, dz * 0.25)
      colors.push(bright, bright, bright * 0.94)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

// 모양 전체를 한 가지 색으로 칠한다
function paint(geometry, color) {
  const painted = geometry.index ? geometry.toNonIndexed() : geometry
  const { r, g, b } = new THREE.Color(color)
  const count = painted.attributes.position.count
  const colors = Array.from({ length: count }, () => [r, g, b]).flat()
  painted.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return painted
}

// 들꽃 하나. 줄기, 가운데, 꽃잎 다섯 장을 한 모양으로 합친다
function createFlowerGeometry([petal, center]) {
  const parts = [
    paint(new THREE.CylinderGeometry(0.007, 0.009, 0.2, 4).translate(0, 0.1, 0), STEM_COLOR),
    paint(new THREE.IcosahedronGeometry(0.021, 1).translate(0, 0.21, 0), center),
  ]
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.CircleGeometry(0.026, 7)
      .scale(1, 1.35, 1)
      .translate(0, 0.042, 0)
      .rotateX(-Math.PI / 2 + 0.3)
      .rotateY(i * Math.PI * 0.4)
      .translate(0, 0.205, 0)
    parts.push(paint(leaf, petal))
  }
  return mergeGeometries(parts)
}

// 바람에 흔들리는 재질. 위쪽일수록 많이 흔들린다
// - time: 흐른 시간(초). 값을 바꾸면 풀이 움직인다
function createSwayMaterial(time) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = time
    shader.vertexShader = `uniform float time;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vec3 root = instanceMatrix[3].xyz;
      float wind = sin(time * 1.5 + root.x * .9 + root.z * .6) + .4 * sin(time * 3.7 + root.z * 3.);
      transformed.x += wind * position.y * position.y * 1.6;`,
    )
    // 잎의 뒷면도 앞면처럼 밝게 칠한다
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/, '1.0'),
    )
  }
  return material
}

// 같은 모양을 여러 자리에 한 번에 그린다
// - spots: { x, z, width, height, turn, color } 목록
function createInstances(geometry, material, spots) {
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length)
  const dummy = new THREE.Object3D()
  const tint = new THREE.Color()

  spots.forEach(({ x, z, width, height, turn, color }, i) => {
    dummy.position.set(x, 0, z)
    dummy.scale.set(width, height, width)
    dummy.rotation.y = turn
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
    if (color) mesh.setColorAt(i, tint.set(color))
  })
  mesh.receiveShadow = true
  return mesh
}

// 내 땅에 풀포기와 들꽃을 심는다
// - landSize: 내 땅 한 변의 칸 수
// - time: 흐른 시간(초)
// - isSmall: 휴대폰처럼 작은 화면인지. 작으면 풀을 덜 심는다
// - items: 내 아이템 목록. 바닥이 있는 것이 놓인 칸에는 심지 않는다
export function createGrass(landSize, time, isSmall, items) {
  const random = createRandom(31)
  const size = landSize * CELL
  const cells = landSize * landSize
  const group = new THREE.Group()
  const material = createSwayMaterial(time)

  // 풀을 심지 않는 칸
  const occupied = new Set(
    items.filter(({ modelName }) => !GRASSY_MODELS.includes(modelName)).map(({ x, y }) => `${x},${y}`),
  )
  const isFree = ({ x, z }) =>
    !occupied.has(`${Math.floor(x / CELL + landSize / 2)},${Math.floor(z / CELL + landSize / 2)}`)

  // 풀포기. 군데군데 비워서 뭉쳐 자란 것처럼 보이게 한다
  const tufts = []
  for (let i = 0; i < cells * (isSmall ? 110 : 190); i++) {
    const x = (random() - 0.5) * (size - 0.7)
    const z = (random() - 0.5) * (size - 0.7)
    const patch = Math.sin(x * 1.3 + 1) * Math.cos(z * 1.7) + Math.sin(x * 0.6 - z * 0.8) * 0.6
    if (patch < -0.15 && random() > 0.25) continue
    tufts.push({
      x,
      z,
      width: 0.75 + random() * 0.6,
      height: 0.6 + random() * 0.75,
      turn: random() * Math.PI * 2,
      color: TUFT_COLORS[i % TUFT_COLORS.length],
    })
  }
  group.add(createInstances(createTuftGeometry(), material, tufts.filter(isFree)))

  // 들꽃. 같은 꽃끼리 몇 송이씩 모여 핀다
  const flowers = FLOWER_COLORS.map(() => [])
  for (let i = 0; i < cells * 1.1; i++) {
    const centerX = (random() - 0.5) * (size - 1.4)
    const centerZ = (random() - 0.5) * (size - 1.4)
    const kind = Math.floor(random() * flowers.length)
    const count = 3 + Math.floor(random() * 5)
    for (let j = 0; j < count; j++) {
      flowers[kind].push({
        x: centerX + (random() - 0.5) * 1.1,
        z: centerZ + (random() - 0.5) * 1.1,
        width: 0.8 + random() * 0.5,
        height: 0.7 + random() * 0.6,
        turn: random() * Math.PI * 2,
      })
    }
  }
  flowers.forEach((spots, kind) => {
    group.add(createInstances(createFlowerGeometry(FLOWER_COLORS[kind]), material, spots.filter(isFree)))
  })

  return group
}
