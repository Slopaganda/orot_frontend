import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { ABOVE_COLOR, BELOW_COLOR, SKY_COLOR, SUN_COLOR } from '../colors.js'
import { createGrass } from './grass.js'
import { CELL, createGround } from './ground.js'

// 처음에 마을을 바라보는 방향(좌우)과 높이(위아래). 단위는 라디안이다
const VIEW_TURN = 0.74
const VIEW_TILT = 0.5

// 만지지 않을 때 그리는 간격(ms). 1초에 30번만 그려 발열과 배터리를 아낀다
const IDLE_INTERVAL = 30

// 마을 3D 화면을 만들어 container 안에 넣는다. 화면을 나갈 때 돌려받은 함수를 부르면 모두 정리한다
// - container: 3D 화면이 들어갈 요소
// - landSize: 내 땅 한 변의 칸 수 (5, 7, 10, 14)
export function createVillageScene(container, landSize) {
  const half = (landSize * CELL) / 2
  const isSmall = Math.min(container.clientWidth, container.clientHeight) < 600
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches

  // 그리는 도구. 선명한 화면에서도 1.5배까지만 그려 느려지지 않게 한다
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.NeutralToneMapping
  container.append(renderer.domElement)

  // 하늘과 안개
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(SKY_COLOR)
  scene.fog = new THREE.Fog(SKY_COLOR)

  // 빛. 햇빛, 하늘에서 내려오는 빛, 주변에서 반사되는 빛
  const sun = new THREE.DirectionalLight(SUN_COLOR, 3.1)
  sun.position.set(0, 21, 15)
  scene.add(sun, new THREE.HemisphereLight(ABOVE_COLOR, BELOW_COLOR, 0.95))
  const pmrem = new THREE.PMREMGenerator(renderer)
  // 빛을 계산할 때만 쓰는 방 모양이라 다 만든 뒤 바로 정리한다
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.04)
  pmrem.dispose()
  room.dispose()
  scene.environment = environment.texture
  scene.environmentIntensity = 0.42

  // 땅과 풀
  const time = { value: 0 }
  scene.add(createGround(landSize), createGrass(landSize, time, isSmall))

  // 카메라. 끌면 돌아가고, 휠이나 두 손가락으로 확대한다
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 520)
  const controls = new OrbitControls(camera, renderer.domElement)
  Object.assign(controls, {
    enableDamping: !isStill,
    dampingFactor: 0.07,
    minPolarAngle: 0.45,
    maxPolarAngle: 1.32,
    screenSpacePanning: false,
    panSpeed: 0.8,
    rotateSpeed: 0.6,
    zoomSpeed: 0.7,
  })
  camera.position.setFromSphericalCoords(1, Math.PI / 2 - VIEW_TILT, VIEW_TURN)

  // 내 땅이 화면을 채우는 거리
  let fitDistance = 1

  // 화면 크기에 맞춘다. 보던 방향과 확대한 정도는 그대로 둔다
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height) return
    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()

    const zoom = camera.position.distanceTo(controls.target) / fitDistance
    fitDistance = getFitDistance(half, camera.aspect, camera.fov)
    controls.minDistance = fitDistance * 0.35
    controls.maxDistance = fitDistance * 1.5
    camera.position
      .sub(controls.target)
      .setLength(fitDistance * zoom)
      .add(controls.target)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()

  // 화면을 옮겨도 내 땅 밖으로 나가지 않게 한다
  const keepInside = () => {
    const { target } = controls
    const x = THREE.MathUtils.clamp(target.x, -half, half)
    const z = THREE.MathUtils.clamp(target.z, -half, half)
    camera.position.x += x - target.x
    camera.position.z += z - target.z
    target.set(x, 0, z)
  }
  controls.addEventListener('change', keepInside)

  // 마지막으로 만진 시각. 만지는 동안과 그 직후에는 부드럽게 그린다
  let touchedAt = 0
  const touch = () => {
    touchedAt = performance.now()
  }
  for (const name of ['pointerdown', 'pointermove', 'wheel']) {
    renderer.domElement.addEventListener(name, touch, { passive: true })
  }

  // 화면을 계속 다시 그린다
  let drawnAt = 0
  renderer.setAnimationLoop((now) => {
    if (now - touchedAt > 1200 && now - drawnAt < IDLE_INTERVAL) return
    drawnAt = now
    if (!isStill) time.value = now / 1000
    controls.update()

    // 멀리서 볼수록 안개도 멀어진다
    const distance = camera.position.distanceTo(controls.target)
    scene.fog.near = distance + landSize * 3 + 12
    scene.fog.far = distance + landSize * 3 + 90
    renderer.render(scene, camera)
  })

  // 정리. 그래픽 메모리는 저절로 비워지지 않아 직접 지운다
  return () => {
    renderer.setAnimationLoop(null)
    observer.disconnect()
    controls.dispose()
    scene.traverse((object) => {
      object.geometry?.dispose()
      object.material?.dispose()
      if (object.isInstancedMesh) object.dispose()
    })
    environment.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}

// 내 땅이 화면을 채우는 거리. 양옆과 아래 모서리는 조금 잘려도 된다
// - half: 내 땅 한 변의 절반, aspect: 화면 가로÷세로, fov: 카메라가 보는 위아래 각도
function getFitDistance(half, aspect, fov) {
  const camera = new THREE.PerspectiveCamera(fov, aspect, 1, 1000)

  // 세로로 긴 화면일수록 양옆을 더 자른다. 다 넣으면 땅이 너무 작아진다
  const limitX = aspect < 0.8 ? 1.85 : aspect < 1.2 ? 1.3 : 1.14

  for (let distance = half; distance < 500; distance++) {
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - VIEW_TILT, VIEW_TURN)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    const isInside = [-half, half].every((x) =>
      [-half, half].every((z) => {
        const corner = new THREE.Vector3(x, 0, z).project(camera)
        return corner.z < 1 && Math.abs(corner.x) < limitX && corner.y > -1.42 && corner.y < 0.8
      }),
    )
    if (isInside) return distance
  }
  return 500
}
