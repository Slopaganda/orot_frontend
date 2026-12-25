import * as THREE from 'three'
import { getDayPart } from '../daylight.js'
import { CELL } from './ground.js'
import { toPosition } from './items.js'
import { loadModel } from './models.js'
import { countSteps, pickRandom } from './route.js'
import { DIRECTIONS, LAKE_MODELS, ROAD_MODELS } from './tiles.js'

// 분야마다 다른 주민의 모델
const RESIDENT_MODELS = {
  백엔드: 'resident-backend',
  프론트엔드: 'resident-frontend',
  데이터: 'resident-data',
  AI: 'resident-ai',
  DevOps: 'resident-devops',
  보안: 'resident-security',
}

// 집과 회사로 치는 건물
const HOMES = ['modern-house', 'cottage', 'villa']
const COMPANIES = ['glass-office', 'brick-loft', 'sky-garden', 'data-center', 'dome-lab', 'core-tower']

// 쉬러 가거나 구경하러 가는 아이템의 탭
const SIGHT_TABS = ['SHOP', 'PROP', 'LANDMARK']

// 걷는 속도(1초에 가는 거리)
const SPEED = 0.72

// 구경하지 않는 것
const NOT_SIGHTS = [...LAKE_MODELS, ...ROAD_MODELS, 'parking-lot']

// 같은 곳에 온 주민끼리 겹치지 않게 저마다 서는 자리. 문 앞에서 [옆으로, 바깥으로] 떨어진 거리이고 한 칸이 1이다
const STANDS = [
  [-0.12, 0.01],
  [0.2, 0.05],
  [-0.4, 0.04],
  [0.38, 0],
  [0.04, 0.06],
  [-0.26, 0.06],
]

// 포인트를 받은 분야마다 주민을 한 명씩 만든다. 돌려받은 update를 부를 때마다 조금씩 움직인다
// 주민은 칸과 칸 사이를 걷는다. 길목 (x, y)는 칸 (x, y)의 왼쪽 위 모서리다
// - fields: 분야별 포인트 목록
// - cache: 한 번 불러온 모델을 모아 둔 Map
export async function createResidents(items, fields, landSize, cache) {
  const group = new THREE.Group()
  const placed = items.filter(({ x }) => x !== null)
  // 주민은 호수를 건널 수 없다
  const blocked = new Set(
    placed.filter(({ modelName }) => LAKE_MODELS.includes(modelName)).map(({ x, y }) => `${x},${y}`),
  )

  // 길목에서 갈 수 있는 이웃 길목. 두 칸 사이를 지나가므로 한쪽이라도 막힌 칸이면 못 간다
  const getNext = (x, y) =>
    DIRECTIONS.map(([dx, dy]) => [x + dx, y + dy]).filter(([nextX, nextY]) => {
      if (Math.min(nextX, nextY) < 0 || Math.max(nextX, nextY) > landSize) return false
      const cellX = Math.min(x, nextX)
      const cellY = Math.min(y, nextY)
      const other = x === nextX ? [cellX - 1, cellY] : [cellX, cellY - 1]
      return !blocked.has(`${cellX},${cellY}`) && !blocked.has(other.join())
    })

  // 길목의 자리. 칸의 모서리라서 칸 가운데보다 반 칸 앞이다
  const toSpot = ([x, y]) => new THREE.Vector3(toPosition(x - 0.5, landSize), 0.06, toPosition(y - 0.5, landSize))

  // 찾아갈 곳. corners는 앞쪽의 두 길목, front는 문 앞, stands는 주민마다 서는 자리, center는 건물 가운데다
  const createPlace = ({ x, y, direction }) => {
    const [dx, dy] = DIRECTIONS[(5 - direction) % 4]
    const corners = [-0.5, 0.5].map((side) => [x + 0.5 + dx / 2 - dy * side, y + 0.5 + dy / 2 + dx * side])
    const center = new THREE.Vector3(toPosition(x, landSize), 0.06, toPosition(y, landSize))
    const front = center.clone().add(new THREE.Vector3((dx * CELL) / 2, 0, (dy * CELL) / 2))
    const stands = STANDS.map(([side, out]) =>
      front.clone().add(new THREE.Vector3((dx * out - dy * side) * CELL, 0, (dy * out + dx * side) * CELL)),
    )
    return { center, front, stands, corners, steps: countSteps(corners, getNext) }
  }
  const findPlaces = (isPlace) => placed.filter(isPlace).map(createPlace)
  const homes = findPlaces(({ modelName }) => HOMES.includes(modelName))
  const companies = findPlaces(({ modelName }) => COMPANIES.includes(modelName))
  const sights = findPlaces(({ tab, modelName }) => SIGHT_TABS.includes(tab) && !NOT_SIGHTS.includes(modelName))

  // 산책하러 갈 아무 칸이나 고른다. 호수이거나 호수에 막혀 걸어갈 수 없는 칸이면 null이다
  const chooseWalk = (resident) => {
    const [x, y, direction] = [landSize, landSize, 4].map((count) => Math.floor(Math.random() * count))
    if (blocked.has(`${x},${y}`)) return null
    const place = createPlace({ x, y, direction })
    return place.steps.has(resident.node.join()) ? { place, isInside: false } : null
  }

  // 시각에 맞는 다음 목적지를 고른다. 걸어갈 수 있는 곳이 없으면 null이다
  // 밤에는 집에 있고, 주말에는 구경을 다닌다. 평일에는 낮에 회사, 저녁에 집을 오가며 사이사이 쉰다
  // 집이나 회사가 아직 없으면 가게나 명소로 대신한다. 그마저 없으면 가만히 서 있지 않게 산책한다
  const choosePlace = (resident, date) => {
    const { isNight, isWork, isWeekend } = getDayPart(date)
    if (isNight && resident.isInside && (homes.includes(resident.place) || !homes.length)) return null
    const base = isNight || !isWork ? homes : companies
    const isResting = !isNight && (isWeekend || resident.isInside || !base.length)
    const canWalk = (place) => place.steps.has(resident.node.join())

    // 쉴 때는 다른 구경거리로 간다. 갈 구경거리가 없으면 집이나 회사로 들어간다
    const sightsToVisit = isResting ? sights.filter((place) => place !== resident.place && canWalk(place)) : []
    if (sightsToVisit.length) return { place: pickRandom(sightsToVisit), isInside: false }

    // 밤에는 지금 서 있는 곳으로도 들어간다
    const places = (base.length ? base : sights).filter(
      (place) => (place !== resident.place || isNight) && canWalk(place),
    )
    if (places.length) return { place: pickRandom(places), isInside: true }
    return chooseWalk(resident)
  }

  const residents = []
  await Promise.all(
    fields.map(async ({ fieldName, point }) => {
      const model = point > 0 && RESIDENT_MODELS[fieldName] && (await loadModel(RESIDENT_MODELS[fieldName], 1, cache))
      if (!model) return
      const mixer = new THREE.AnimationMixer(model)
      const walking = mixer.clipAction(model.animations[0]).play()
      residents.push({ object: model, mixer, walking, stand: residents.length, isInside: false })
    }),
  )

  // 처음 서 있을 곳. 밤에는 집 안, 그 밖에는 아이템 앞이다
  const { isNight } = getDayPart(new Date())
  const starts = isNight && homes.length ? homes : [...sights, ...homes, ...companies]
  residents.forEach((resident, i) => {
    if (!starts.length) return
    const place = starts[(i * 3) % starts.length]
    const { object } = resident
    group.add(object)
    object.position.copy(place.stands[resident.stand])
    object.visible = !isNight
    Object.assign(resident, { place, node: pickRandom(place.corners), isInside: isNight, wait: i * 0.6, targets: [] })
  })

  // 목적지까지 걸어갈 자리를 차례로 적는다. 안에 있던 주민은 문 앞으로 먼저 나온다
  const setRoute = (resident, { place, isInside }) => {
    const targets = []
    if (resident.isInside) targets.push(resident.place.front)
    targets.push(toSpot(resident.node))
    while (place.steps.get(resident.node.join()) > 0) {
      const steps = place.steps.get(resident.node.join())
      resident.node = getNext(...resident.node).find((next) => place.steps.get(next.join()) === steps - 1)
      targets.push(toSpot(resident.node))
    }
    if (isInside) targets.push(place.front, place.front.clone().lerp(place.center, 0.5))
    else targets.push(place.stands[resident.stand])
    Object.assign(resident, { place, isInside, targets })
    resident.object.visible = true
  }

  // 몸을 그쪽으로 부드럽게 돌린다
  const turnTo = (object, { x, z }, seconds) => {
    const angle = Math.atan2(x - object.position.x, z - object.position.z) - object.rotation.y
    object.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, seconds * 6)
  }

  // 주민을 조금 움직인다
  // - seconds: 지난 시간(초), date: 지금 시각
  const update = (seconds, date) => {
    for (const resident of residents) {
      const { object, mixer, walking, targets, place } = resident
      if (!place) continue
      const isWalking = targets.length > 0
      walking.weight += ((isWalking ? 1 : 0.06) - walking.weight) * Math.min(1, seconds * 5)
      mixer.update(seconds)

      // 걷는 중. 한 자리에 닿으면 다음 자리로 간다
      if (isWalking) {
        turnTo(object, targets[0], seconds)
        const distance = object.position.distanceTo(targets[0])
        object.position.lerp(targets[0], Math.min(1, (SPEED * seconds) / distance || 1))
        if (distance > SPEED * seconds) continue
        targets.shift()
        if (targets.length) continue
        resident.wait = resident.isInside ? 15 + Math.random() * 20 : 4 + Math.random() * 5
        object.visible = !resident.isInside
        continue
      }

      // 도착해서 쉬는 중. 다 쉬면 다음 목적지를 고른다
      turnTo(object, place.center, seconds)
      resident.wait -= seconds
      if (resident.wait > 0) continue
      const next = choosePlace(resident, date)
      if (next) setRoute(resident, next)
      else resident.wait = 5
    }
  }
  return { group, update, people: group.children }
}
