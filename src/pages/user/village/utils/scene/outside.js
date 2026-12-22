import * as THREE from 'three'
import { FIREFLY_COLOR, STREAM_COLORS } from '../colors.js'
import { CELL } from './ground.js'
import { loadModel } from './models.js'
import { createRandom } from './random.js'
import { getHeight, getOutside, getStreamX, isRoadSide, isStreamSide, STREAM_LEVEL, STREAM_WIDTH } from './terrain.js'

// 내 땅 바깥의 풍경. 숲, 덤불, 바위, 개울과 다리, 밤에 떠다니는 반딧불이
// 아이템이 아니라서 옮기거나 살 수 없다

// 내 땅에서 이만큼까지 나무를 심는다. 더 멀면 안개에 가려진다
const REACH = 46

// 심을 것. [모델 이름, 큰 화면의 개수, 작은 화면의 개수, 내 땅에서 떨어질 거리, 가장 작은 크기, 가장 큰 크기]
const PLANTS = [
  ['outside-oak', 30, 16, 10, 0.8, 1.25],
  ['outside-birch', 20, 10, 10.5, 0.75, 1.15],
  ['outside-pine', 52, 26, 11.5, 0.75, 1.45],
  ['outside-bush', 38, 20, 6, 0.7, 1.25],
  ['outside-rock', 18, 10, 6, 0.6, 1.3],
]

// 여러 개를 한 번에 그리는 재질. 바람에 흔들리고, 카메라 앞을 가리는 나무는 작아진다
// - time: 흐른 시간(초), half: 내 땅 한 변의 절반
function createPlantMaterial(material, time, half) {
  const plant = material.clone()
  plant.onBeforeCompile = (shader) => {
    shader.uniforms.time = time
    shader.uniforms.half_ = { value: half }
    shader.vertexShader = `uniform float time, half_;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.);
      vec3 root = instanceMatrix[3].xyz;
      root.y = 0.;
      vec2 edge = clamp(root.xz, -half_, half_);
      vec2 view = cameraPosition.xz - edge;
      float front = smoothstep(0., .35, dot(normalize(root.xz - edge), normalize(view)));
      float limit = cameraPosition.y / max(length(view), 1.) * length(root.xz - edge);
      float show = mix(1., clamp(limit / 3.4, 0., 1.), front) * smoothstep(5., 13., distance(cameraPosition, root));
      mvPosition.xz = root.xz + (mvPosition.xz - root.xz) * show;
      mvPosition.y *= show;
      mvPosition.x += sin(time * 1.1 + root.x * .7 + root.z * .4) * mvPosition.y * mvPosition.y * .004;
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`,
    )
  }
  return plant
}

// 불러온 모델을 여러 자리에 한 번에 그린다
// - spots: { x, y, z, size, turn } 목록, hasShadow: 그림자를 만들지
function createPlants(model, spots, time, half, hasShadow) {
  const group = new THREE.Group()
  const spot = new THREE.Object3D()
  model.updateMatrixWorld(true)
  model.traverse((part) => {
    if (!part.isMesh) return
    const mesh = new THREE.InstancedMesh(part.geometry, createPlantMaterial(part.material, time, half), spots.length)
    spots.forEach(({ x, y, z, size, turn }, i) => {
      spot.position.set(x, y, z)
      spot.scale.setScalar(size)
      spot.rotation.y = turn
      spot.updateMatrix()
      mesh.setMatrixAt(i, spot.matrix)
    })

    // 압축된 모델은 모양의 크기를 따로 적어 두어서, 모양에 미리 곱한다
    mesh.geometry = part.geometry.clone()
    mesh.geometry.setAttribute('position', toFloat(part.geometry.attributes.position))
    mesh.geometry.applyMatrix4(part.matrixWorld)
    mesh.castShadow = hasShadow
    mesh.receiveShadow = true
    group.add(mesh)
  })
  return group
}

// 압축된 숫자를 풀어 놓는다
function toFloat(attribute) {
  const values = new Float32Array(attribute.count * 3)
  for (let i = 0; i < attribute.count; i++) {
    values.set([attribute.getX(i), attribute.getY(i), attribute.getZ(i)], i * 3)
  }
  return new THREE.BufferAttribute(values, 3)
}

// 심을 자리를 고른다. 군데군데 모여 숲이 되고, 내 땅 가까이에는 드물다
// 후보마다 난수를 늘 다섯 번 뽑아서, 길이 바뀌어도 길에서 먼 나무는 거의 그대로 있다
function getSpots(random, half, exits, [, many, few, near, small, large], isSmall, isTree) {
  const spots = []
  const count = isSmall ? few : many
  for (let tries = 0; spots.length < count && tries < 4000; tries++) {
    // 멀수록 드물게 심는다
    const angle = random() * Math.PI * 2
    const reach = half * 1.1 + 3 + random() ** 1.5 * (isTree ? REACH : 24)
    const size = small + random() * (large - small)
    const turn = random() * Math.PI * 2
    const luck = random()
    const x = Math.cos(angle) * reach * 1.2
    const z = Math.sin(angle) * reach * 1.2
    const grove = Math.sin(x * 0.21 + 2) * Math.cos(z * 0.19) + Math.sin(x * 0.09 - z * 0.12) * 0.7
    if (getOutside(x, z, half) < near || isStreamSide(x, z, half) || isRoadSide(x, z, half, exits)) continue
    if (isTree && grove < 0.25 && luck > 0.08) continue
    if (spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) < (isTree ? 2.4 : 1.6))) continue
    spots.push({ x, y: getHeight(x, z, half, exits) - 0.04, z, size, turn })
  }
  return spots
}

// 개울의 물. 가운데는 깊고 가장자리는 얕은 색이다
function createStream(half, material) {
  const positions = []
  const colors = []
  const index = []
  const [deep, shallow] = STREAM_COLORS.map((color) => new THREE.Color(color))
  for (let row = 0; row <= 130; row++) {
    const z = (row - 65) * 2.4
    const x = getStreamX(z, half)
    for (const side of [-1, -0.45, 0.45, 1]) {
      positions.push(x + side * STREAM_WIDTH * 1.6, STREAM_LEVEL, z)
      colors.push(...(Math.abs(side) === 1 ? shallow : deep))
    }
    if (!row) continue
    for (let i = 0; i < 3; i++) {
      const corner = row * 4 + i
      index.push(corner - 4, corner, corner + 1, corner - 4, corner + 1, corner - 3)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  const stream = new THREE.Mesh(geometry, material)
  stream.receiveShadow = true
  return stream
}

// 반딧불이. 밤에만 천천히 떠다니며 깜박인다
// - night: 밤 정도(0 낮 ~ 1 밤)
function createFireflies(random, half, time, night) {
  const positions = []
  for (let i = 0; i < 90; i++) {
    const angle = random() * Math.PI * 2
    const reach = half * (0.5 + random() * 0.9) + random() * 6
    positions.push(Math.cos(angle) * reach, 0.5 + random() * 1.6, Math.sin(angle) * reach)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  const material = new THREE.ShaderMaterial({
    uniforms: { time, night, color: { value: new THREE.Color(FIREFLY_COLOR) } },
    vertexShader: `uniform float time, night; varying float blink;
    void main() {
      vec3 p = position + vec3(sin(time * .5 + position.z * 3.), sin(time * .8 + position.x * 5.) * .35, cos(time * .4 + position.x * 2.));
      blink = night * smoothstep(-.2, .9, sin(time * 1.3 + position.x * 9. + position.z * 7.));
      vec4 view = modelViewMatrix * vec4(p, 1.);
      gl_Position = projectionMatrix * view;
      gl_PointSize = 620. / -view.z;
    }`,
    fragmentShader: `uniform vec3 color; varying float blink;
    void main() {
      float far = length(gl_PointCoord - .5) * 2.;
      gl_FragColor = vec4(color, blink * (pow(max(0., 1. - far), 2.5) * .55 + smoothstep(.24, .1, far)));
    }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const fireflies = new THREE.Points(geometry, material)
  fireflies.frustumCulled = false
  return fireflies
}

// 바깥 풍경을 만든다. 나무 모델은 불러오는 대로 나타난다
// - time: 흐른 시간(초), night: 밤 정도, isSmall: 휴대폰처럼 작은 화면인지
// - exits: 마을을 드나드는 곳 목록
// - waterMaterial: 개울에 쓰는 물 재질, cache: 한 번 불러온 모델을 모아 둔 Map
export async function createOutside(landSize, exits, time, night, isSmall, waterMaterial, cache) {
  const half = (landSize * CELL) / 2
  const group = new THREE.Group()
  group.add(createStream(half, waterMaterial), createFireflies(createRandom(77), half, time, night))

  // 난수를 종류마다 따로 써서, 한 종류의 자리가 바뀌어도 다른 종류는 그대로다
  const plants = PLANTS.map((plant, i) => {
    const random = createRandom(100003 * (i + 1))
    return [plant[0], getSpots(random, half, exits, plant, isSmall, i < 3)]
  })
  const random = createRandom(700001)
  const reeds = Array.from({ length: isSmall ? 20 : 38 }, () => {
    const z = (random() * 2 - 1) * (half + 24)
    const side = random() < 0.5 ? -1 : 1
    const x = getStreamX(z, half) + side * (STREAM_WIDTH * 0.95 + random() * 0.7)
    return { x, y: getHeight(x, z, half, exits), z, size: 0.8 + random() * 0.7, turn: random() * Math.PI * 2 }
  }).filter(({ x, z }) => !isRoadSide(x, z, half, exits))

  // 오솔길이 개울을 건너는 나무다리
  const bridges = exits
    .filter(({ hasRoad }) => !hasRoad)
    .map(({ line }) => ({ x: getStreamX(line, half), y: 0, z: line, size: 1.05, turn: 0 }))

  await Promise.all(
    [...plants, ['outside-reed', reeds], ['outside-bridge', bridges]].map(async ([modelName, spots]) => {
      const model = await loadModel(modelName, 1, cache)
      if (!model) return

      // 그림자는 내 땅 둘레의 것만 만들어 느려지지 않게 한다
      for (const isNear of [true, false]) {
        const chosen = spots.filter(({ x, z }) => getOutside(x, z, half) < 14 === isNear)
        if (chosen.length) group.add(createPlants(model, chosen, time, half, isNear))
      }
    }),
  )
  return group
}
