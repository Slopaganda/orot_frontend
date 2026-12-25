import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { CURSOR_COLOR } from '../colors.js'
import { createBorder } from './border.js'
import { createCars } from './cars.js'
import { createEditor } from './editor.js'
import { createRoadFinder, getExits } from './exits.js'
import { createFrame } from './frame.js'
import { createGrass } from './grass.js'
import { CELL, createGround } from './ground.js'
import { createItems } from './items.js'
import { createLight } from './light.js'
import { createOutside } from './outside.js'
import { createPicker } from './picker.js'
import { createResidents } from './residents.js'
import { createWaterMaterial } from './water.js'

// 처음에 마을을 바라보는 방향(좌우)과 높이(위아래). 단위는 라디안이다
const VIEW_TURN = 0.74
const VIEW_TILT = 0.5

// 만지지 않을 때 그리는 간격(ms). 1초에 30번만 그려 발열과 배터리를 아낀다
const IDLE_INTERVAL = 30

// 하늘의 밝기를 시각에 맞추는 간격(ms)
const LIGHT_INTERVAL = 20000

// 마을 3D 화면을 만들어 container 안에 넣는다
// 돌려받은 setItems로 아이템을 놓고, setPicking으로 놓을 칸을 고르게 하고, setEditing으로 꾸미기를 켜고,
// setCursor와 getStep으로 키보드로 칸을 옮겨 다니게 하고, 화면을 나갈 때 dispose로 모두 정리한다
// - container: 3D 화면이 들어갈 요소
// - landSize: 내 땅 한 변의 칸 수 (5, 7, 10, 14)
// - onProgress: 처음 놓을 모델을 불러오는 동안 불러온 비율(0~1)로 부른다. 다 놓으면 1이다
// - onPlaced: 아이템을 다 놓을 때마다 불러오지 못한 건물이나 담이 있는지로 부른다
export function createVillageScene(container, landSize, { onProgress, onPlaced }) {
  const half = (landSize * CELL) / 2
  const isSmall = Math.min(container.clientWidth, container.clientHeight) < 600
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches

  // 그리는 도구. 선명한 화면에서도 1.5배까지만 그려 느려지지 않게 한다
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.NeutralToneMapping

  // 그림자. 아이템이 바뀔 때만 다시 그려 느려지지 않게 한다
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  container.append(renderer.domElement)

  // 하늘과 빛. 그림자는 내 땅과 그 둘레까지만 그린다
  const scene = new THREE.Scene()
  const night = { value: 0 }
  const light = createLight(scene, half + 17, isSmall, night)

  // 사방에서 은은하게 비치는 빛
  let environment = null
  const setEnvironment = () => {
    const pmrem = new THREE.PMREMGenerator(renderer)
    // 빛을 계산할 때만 쓰는 방 모양이라 다 만든 뒤 바로 정리한다
    const room = new RoomEnvironment()
    environment = pmrem.fromScene(room, 0.04)
    pmrem.dispose()
    room.dispose()
    scene.environment = environment.texture
  }
  setEnvironment()

  // 브라우저가 그래픽을 껐다 켜면 이 빛과 그림자가 지워져서 마을이 어두워진다. 다시 만든다
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    setEnvironment()
    renderer.shadowMap.needsUpdate = true
  })

  // 흐른 시간(초). 풀과 물결을 움직일 때 쓴다
  const time = { value: 0 }
  const waterMaterial = createWaterMaterial(time)

  // 땅 위에 놓인 것, 둘레의 담, 거기 심은 풀, 차, 주민. setItems가 채운다
  let itemGroup = new THREE.Group()
  let border = new THREE.Group()
  let grass = new THREE.Group()
  let cars = null
  let residents = null

  // 한 번 불러온 모델과 스스로 움직이는 부품
  const models = new Map()
  let movers = []

  // 땅과 바깥 풍경. 마을을 드나드는 곳이 바뀌면 길이 지나가도록 다시 만든다
  // 바깥 풍경을 불러오는 동안 또 바뀌었거나 화면을 나갔으면 넣지 않고 지운다
  let land = null
  let landKey = null
  const setLand = async (exits) => {
    const key = JSON.stringify(exits)
    if (key === landKey) return
    landKey = key
    if (land) {
      scene.remove(land)
      disposeAll(land)
    }
    const nextLand = new THREE.Group().add(createGround(landSize, time, exits))
    land = nextLand
    scene.add(land)

    const outside = await createOutside(landSize, exits, time, night, isSmall, waterMaterial, models)
    if (land !== nextLand) return disposeAll(outside)
    land.add(outside)
    renderer.shadowMap.needsUpdate = true
  }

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

  // 내 땅과 둘레의 담이 화면을 채우는 거리
  let fitDistance = 1

  // 내 땅이 화면을 채우는 거리로 옮긴다. 보던 방향과 확대한 정도는 그대로 둔다
  const fit = () => {
    const zoom = camera.position.distanceTo(controls.target) / fitDistance
    fitDistance = getFitDistance(half + 2.5, itemGroup.children, camera.aspect, camera.fov)
    controls.minDistance = fitDistance * 0.35
    controls.maxDistance = fitDistance * 1.5
    camera.position
      .sub(controls.target)
      .setLength(fitDistance * zoom)
      .add(controls.target)
  }

  // 화면 크기에 맞춘다
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height) return
    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    fit()
  }

  // 크기를 바꾸면 그린 것이 지워져서, 깜빡이지 않게 바로 다시 그린다
  const observer = new ResizeObserver(() => {
    resize()
    renderer.render(scene, camera)
  })
  observer.observe(container)
  resize()

  // 아이템을 놓을 칸 고르기
  const picker = createPicker(scene, camera, renderer.domElement, landSize, models)

  // 꾸미기. 꾸미는 동안에는 차와 주민을 감춘다
  // 아이템을 새로 놓는 동안에는 전에 놓은 것을 만지지 못하게 한다
  let isPlacing = false
  const editor = createEditor(
    scene,
    camera,
    renderer.domElement,
    controls,
    landSize,
    () => (isPlacing ? null : itemGroup.children),
    () => (renderer.shadowMap.needsUpdate = true),
  )
  let isEditing = false
  const setEditing = (editing) => {
    isEditing = Boolean(editing)
    editor.setEditing(editing)
    if (cars) cars.group.visible = residents.group.visible = !isEditing
  }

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

  // 키보드로 보고 있는 칸의 테두리. cell이 null이면 감춘다
  const cursor = createFrame(scene, landSize, CURSOR_COLOR, 0.45)
  const setCursor = (cell) => {
    cursor.show(cell)
    touch()
  }

  // 화면에서 본 방향을 칸의 방향 [x, y]로 바꾼다. 마을을 돌려 보아도 화살표 키가 보이는 대로 움직인다
  // - right: 오른쪽 1, 왼쪽 -1, down: 아래 1, 위 -1
  const getStep = (right, down) => {
    const turn = Math.round(controls.getAzimuthalAngle() / (Math.PI / 2)) * (Math.PI / 2)
    const cos = Math.round(Math.cos(turn))
    const sin = Math.round(Math.sin(turn))
    return [right * cos + down * sin, down * cos - right * sin]
  }

  // 밝기를 마지막으로 맞춘 시각
  let litAt = -Infinity

  // 아이템을 땅에 놓는다. 모델을 다 불러온 뒤에 전에 놓은 것과 바꾼다
  // - items: 서버에서 받은 아이템 목록, level: 내 레벨, fields: 분야별 포인트 목록
  let lastRequest = 0
  let isPlaced = false
  const setItems = async (items, level, fields) => {
    const request = ++lastRequest
    isPlacing = true
    editor.release()
    const isRoad = createRoadFinder(items, landSize)
    const exits = getExits(items, landSize)
    setLand(exits)
    const placing = Promise.all([
      createItems(items, landSize, level, isRoad, models),
      createBorder(landSize, level, exits, models),
      createCars(items, landSize, exits, isRoad, models),
      createResidents(items, fields, landSize, models),
    ])

    // 처음 들어왔을 때만 얼마나 불러왔는지 알려 준다
    if (!isPlaced) {
      const loadings = [...models.values()]
      let loaded = 0
      loadings.forEach(async (loading) => {
        await loading
        loaded++
        if (request === lastRequest && !isPlaced) onProgress(loaded / (loadings.length + 1))
      })
    }
    const [nextGroup, nextBorder, nextCars, nextResidents] = await placing

    // 불러오는 동안 아이템이 또 바뀌었거나 화면을 나갔으면 그만둔다
    if (request !== lastRequest) return
    isPlacing = false

    scene.remove(itemGroup, border, grass)
    if (cars) scene.remove(cars.group, residents.group)
    disposeAll(grass)
    border.children.forEach((copies) => copies.children.forEach((mesh) => mesh.dispose()))
    itemGroup = nextGroup
    border = nextBorder
    cars = nextCars
    residents = nextResidents
    grass = createGrass(landSize, time, isSmall, items)
    scene.add(itemGroup, border, grass, cars.group, residents.group)
    cars.group.visible = residents.group.visible = !isEditing

    movers = []
    itemGroup.traverse((object) => {
      if (MOVES.some((name) => name in object.userData)) movers.push(object)

      // 그림자는 늘 다시 그리지 않아서, 헤엄치는 오리에게는 넣지 않는다
      if ('swim' in object.userData) object.traverse((part) => (part.castShadow = false))
      if (object.material?.name === 'water') object.material = waterMaterial
    })

    // 차와 주민은 움직이므로 그림자를 모델에 붙은 판으로 대신한다
    for (const { group } of [cars, residents]) group.traverse((object) => (object.castShadow = false))

    // 새로 놓은 것의 불빛과 그림자도 지금 시각에 맞춘다
    litAt = -Infinity
    fit()
    isPlaced = true
    onProgress(1)
    onPlaced(Boolean(itemGroup.userData.hasMissing || border.userData.hasMissing))
  }

  // 화면을 계속 다시 그린다
  let drawnAt = 0
  renderer.setAnimationLoop((now) => {
    if (now - touchedAt > 1200 && now - drawnAt < IDLE_INTERVAL) return
    const seconds = Math.min(0.05, (now - drawnAt) / 1000)
    drawnAt = now
    const date = new Date()
    if (now - litAt > LIGHT_INTERVAL) {
      litAt = now
      light.update(date)
      renderer.shadowMap.needsUpdate = true
    }
    if (!isStill) {
      time.value = now / 1000
      movers.forEach((object) => move(object, time.value, seconds))
      residents?.update(seconds, date)
      cars?.update(seconds, date, residents.people)
    }
    controls.update()

    // 멀리서 볼수록 안개도 멀어진다
    const distance = camera.position.distanceTo(controls.target)
    scene.fog.near = distance + landSize * 3 + 12
    scene.fog.far = distance + landSize * 3 + 90
    renderer.render(scene, camera)
  })

  // 정리. 그래픽 메모리는 저절로 비워지지 않아 직접 지운다
  const dispose = () => {
    lastRequest++
    land = null
    renderer.setAnimationLoop(null)
    observer.disconnect()
    controls.dispose()
    picker.dispose()
    editor.dispose()
    cursor.dispose()
    disposeAll(scene)
    models.forEach((loading) => loading.then((model) => model && disposeAll(model)))
    waterMaterial.dispose()
    light.dispose()
    environment.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }

  return { setItems, setPicking: picker.setPicking, setEditing, setCursor, getStep, dispose }
}

// 모델 파일에 적혀 있는 움직임의 이름
const MOVES = ['spin', 'sway', 'wheel', 'bob', 'swim', 'ripple']

// 스스로 움직이는 부품을 조금 움직인다. 움직임은 모델 파일에 적혀 있다
// - spin: 옆으로 돈다, sway: 바람에 흔들린다, wheel: 바퀴처럼 돈다, bob: 위아래로 떠 있다
// - swim: 둥글게 헤엄친다, ripple: 물결 고리가 퍼지며 사라진다
function move(object, time, seconds) {
  const { spin, sway, wheel, bob, swim, ripple } = object.userData
  if (spin) object.rotation.y -= seconds * spin
  if (sway) object.rotation.z = Math.sin(time * 1.1 + object.id) * 0.014
  if (bob) object.position.y = Math.sin(time * 0.9) * bob
  if (swim) {
    const angle = time * 0.22
    object.position.set(Math.cos(angle) * swim, 0, Math.sin(angle) * swim)
    object.rotation.y = 0.62 + Math.sin(angle) * 0.35
  }
  if (ripple !== undefined) {
    const spread = (time * 0.3 + ripple) % 1
    object.scale.setScalar(0.75 + spread * 0.75)
    object.material.opacity = (1 - spread) * 0.45
  }
  if (!wheel) return
  object.rotation.z -= seconds * wheel

  // 대관람차의 칸은 바퀴가 돌아도 똑바로 매달려 있다
  object.children.forEach((child) => {
    if (child.userData.hang) child.rotation.z = -object.rotation.z
  })
}

// 안에 든 모양과 재질을 그래픽 메모리에서 지운다
function disposeAll(root) {
  root.traverse((object) => {
    object.geometry?.dispose()
    object.material?.dispose()
    if (object.isInstancedMesh) object.dispose()
  })
}

// 내 땅이 화면을 채우는 거리. 양옆과 아래 모서리는 조금 잘려도 된다
// - half: 땅과 담을 더한 한 변의 절반, items: 놓인 아이템. 꼭대기가 잘리지 않게 한다
// - aspect: 화면 가로÷세로, fov: 카메라가 보는 위아래 각도
function getFitDistance(half, items, aspect, fov) {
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
    const isTopInside = items.every(({ position, userData }) => {
      const top = new THREE.Vector3(position.x, userData.height, position.z).project(camera)
      return top.y < 0.97
    })
    if (isInside && isTopInside) return distance
  }
  return 500
}
