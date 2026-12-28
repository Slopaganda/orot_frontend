import * as THREE from 'three'
import { getDayPart } from '../daylight.js'
import { CELL } from './ground.js'
import { toPosition } from './items.js'
import { loadModel } from './models.js'
import { countSteps, pickRandom } from './route.js'
import { DIRECTIONS, getLots } from './tiles.js'

// 주차장 한 곳의 네 칸에 서는 차와, 주차장 가운데에서 칸까지의 거리
const CAR_MODELS = ['car-yellow', 'car-blue', 'car-orange', 'car-van']
const SLOTS = [-1.23, -0.41, 0.41, 1.23]
const SLOT_DEPTH = -0.76

// 길 가운데에서 오른쪽 차로까지의 거리
const LANE = 0.54

// 가장 빠를 때의 속도와 후진할 때의 속도(1초에 가는 거리)
const SPEED = 1.45
const REVERSE_SPEED = 0.7

// 성문 밖에서 달리는 속도와, 안개 속으로 사라질 때까지 달리는 칸 수
const OUTSIDE_SPEED = 2.8
const OUTSIDE_CELLS = 26

// 마을에 놀러 오는 차의 가장 많은 수. 찻길이 지나는 성문마다 한 대씩 온다
const MAX_VISITORS = 3

// 주차장에서 이어진 길이 이 칸 수보다 짧으면 차가 나오지 않는다. 네 대가 다니기에 좁다
const MIN_ROAD = 6

// 앞이 막혀도 이만큼(초) 기다렸으면 지나간다. 서로 기다리다 멈추는 일을 막는다
const PATIENCE = 4

// 방향(0~3)을 3D 공간의 화살표로 바꾼다
const toVector = (side) => new THREE.Vector3(DIRECTIONS[side][0], 0, DIRECTIONS[side][1])

// from에서 to까지 부드럽게 휘는 길. 들어가는 방향과 나가는 방향을 맞춘다
function createPath(from, fromSide, to, toSide) {
  const distance = from.distanceTo(to)
  const bend = distance < LANE * 2.5 ? 2 : distance * 0.55
  return new THREE.CubicBezierCurve3(
    from,
    from.clone().addScaledVector(toVector(fromSide), bend),
    to.clone().addScaledVector(toVector(toSide), -bend),
    to,
  )
}

// 주차장마다 차 네 대와, 밖에서 놀러 오는 차를 만든다. 돌려받은 update를 부를 때마다 조금씩 움직인다
// 차는 성문으로 나가 안개 속으로 사라졌다가, 조금 뒤에 아무 성문으로나 다시 들어온다
// - exits: 마을을 드나드는 곳 목록
// - isRoad: 그 칸이 길인지 알려 주는 함수
// - cache: 한 번 불러온 모델을 모아 둔 Map
export async function createCars(items, landSize, exits, isRoad, cache) {
  const group = new THREE.Group()
  const models = await Promise.all(CAR_MODELS.map((modelName) => loadModel(modelName, 1, cache)))

  const move = (x, y, side) => [x + DIRECTIONS[side][0], y + DIRECTIONS[side][1]]

  // 성문 칸부터 밖으로 이어지는 칸들. 마지막 칸은 안개 속이다
  // - inward: 마을로 들어오는 방향
  const roads = exits
    .filter(({ hasRoad }) => hasRoad)
    .map(({ x, y, side }) => {
      const [dx, dy] = DIRECTIONS[side]
      const cells = Array.from({ length: OUTSIDE_CELLS }, (_, i) => [x + dx * i, y + dy * i])
      return { cells, end: cells.at(-1), inward: (side + 2) % 4 }
    })
  const outside = new Set(roads.flatMap(({ cells }) => cells.slice(1).map((cell) => cell.join())))
  const ends = new Set(roads.map(({ end }) => end.join()))
  const canDrive = (x, y) => isRoad(x, y) || outside.has(`${x},${y}`)

  // 차가 다닐 수 있는 이웃 칸의 방향
  const getSides = (x, y) => [0, 1, 2, 3].filter((side) => canDrive(...move(x, y, side)))
  const getNext = (x, y) => getSides(x, y).map((side) => move(x, y, side))

  // 칸의 가장자리에서 오른쪽 차로의 자리. step이 -1이면 들어오는 곳, 1이면 나가는 곳이다
  const getLane = ([x, y], side, step) =>
    new THREE.Vector3(toPosition(x, landSize), 0.035, toPosition(y, landSize))
      .addScaledVector(toVector(side), (step * CELL) / 2)
      .addScaledVector(toVector((side + 1) % 4), LANE)

  const cars = []
  const lots = getLots(items, isRoad)
  SLOTS.forEach((slot, i) => {
    for (const { x, y, direction, gate } of lots) {
      if (!models[i]) continue
      const object = models[i].clone()
      const center = new THREE.Vector3(toPosition(x, landSize), 0, toPosition(y, landSize))
      const angle = (direction * Math.PI) / 2
      const spot = new THREE.Vector3(slot, 0.06, SLOT_DEPTH).applyAxisAngle(new THREE.Vector3(0, 1, 0), angle)
      object.position.copy(center).add(spot)
      object.rotation.y = angle + Math.PI
      group.add(object)

      // 주차장이 바라보는 길. 길이 없거나 짧으면 차는 늘 서 있다
      const front = (5 - direction) % 4
      const steps = countSteps([gate], getNext)
      if (!isRoad(...gate) || steps.size < MIN_ROAD) continue
      cars.push({
        object,
        gate,
        slot: object.position.clone(),
        inside: (front + 2) % 4,
        steps,
        roads: roads.filter(({ end }) => steps.has(end.join())),
        isParked: true,
        speed: 0,
        waited: 0,
      })
    }
  })

  // 놀러 오는 차. 집은 마을 밖이라서, 집에 갈 때는 가까운 성문으로 나간다
  const parkingCars = cars.length
  const outsideSteps = countSteps(
    roads.map(({ end }) => end),
    getNext,
  )
  roads.slice(0, MAX_VISITORS).forEach((_, i) => {
    if (!models[i]) return
    const object = models[i].clone()
    object.visible = false
    group.add(object)
    cars.push({ object, gate: [], steps: outsideSteps, roads, isVisitor: true, isAway: true, awayFor: 0, speed: 0 })
  })

  // 길 한 구간을 새로 달린다
  const setPath = (car, path, isLeaving = false) => {
    Object.assign(car, { path, isLeaving, length: path.getLength(), moved: 0 })
  }

  // 칸에 들어와서 나갈 방향을 고른다. 집에 갈 때는 주차장에 가까운 쪽, 아니면 아무 쪽이나 간다
  const enter = (car, cell, side, isGoingHome) => {
    Object.assign(car, { cell, isParking: isGoingHome && cell.join() === car.gate.join() })
    const from = getLane(cell, side, -1)
    if (car.isParking) {
      setPath(car, createPath(from, side, car.slot, car.inside))
      return
    }
    const back = (side + 2) % 4
    // 안개 속의 마지막 칸에서는 곧장 간다
    const sides = ends.has(cell.join()) ? [side] : getSides(...cell)
    const ahead = sides.filter((next) => next !== back)
    const getDistance = (next) => car.steps.get(move(...cell, next).join())
    if (isGoingHome) car.side = sides.reduce((best, next) => (getDistance(next) < getDistance(best) ? next : best))
    else car.side = pickRandom(ahead.length ? ahead : sides)
    setPath(car, createPath(from, side, getLane(cell, car.side, 1), car.side))
  }

  // 주차장에서 나와 처음 들어설 방향. 주차장 쪽 차로로 나오되, 뒤로 나온 자리가 길이 아니면 다른 쪽으로 나온다
  const getExitSide = ({ gate, inside }) =>
    [3, 1, 0].map((turn) => (inside + turn) % 4).find((side) => canDrive(...move(...gate, (side + 2) % 4)))

  // 지금 구간에서 차가 있을 자리와 방향을 맞춘다. 나올 때는 들어가는 길을 거꾸로 간다
  const place = (car) => {
    const ratio = Math.min(1, car.moved / car.length)
    const at = car.isLeaving ? 1 - ratio : ratio
    const { x, z } = car.path.getTangentAt(at)
    car.path.getPointAt(at, car.object.position)
    car.object.rotation.y = Math.atan2(x, z)
  }

  // 나를 뺀 다른 차. 마을 밖으로 사라진 차는 빼놓는다
  const getOthers = (car) => cars.filter((other) => other !== car && !other.isAway)
  const isClear = (car, position, distance) =>
    getOthers(car).every(({ object }) => object.position.distanceTo(position) > distance)

  // 안개 속의 마지막 칸을 지나 사라진다
  const leave = (car) => {
    Object.assign(car, { isAway: true, awayFor: 2 + Math.random() * 6 })
    car.object.visible = false
  }

  // 아무 성문으로나 이어지는 길을 골라 안개 속에서 나타난다. 그 자리에 다른 차가 있으면 다음에 온다
  const comeBack = (car, isGoingHome) => {
    const { end, inward } = pickRandom(car.roads)
    if (!isClear(car, getLane(end, inward, -1), 4)) return
    Object.assign(car, { isAway: false, speed: OUTSIDE_SPEED, waited: 0 })
    car.object.visible = true
    enter(car, end, inward, isGoingHome)
    place(car)
  }

  // 바로 앞에 있는지 본다. object는 다른 차나 주민의 3D 모델이다
  const isAhead = (car, object) => {
    const { position, rotation } = car.object
    const x = object.position.x - position.x
    const z = object.position.z - position.z
    const [forwardX, forwardZ] = [Math.sin(rotation.y), Math.cos(rotation.y)]
    const ahead = x * forwardX + z * forwardZ
    return ahead > 0.1 && ahead < 2.3 && Math.abs(x * forwardZ - z * forwardX) < 0.75
  }

  // 같은 쪽으로 가는 앞차가 있는지. 앞차는 끝까지 기다린다
  // 둘이 서로를 앞차로 보면 영원히 멈추므로 그때는 앞차로 치지 않는다
  const isFollowing = (car) =>
    getOthers(car).some(
      (other) =>
        !other.isParked &&
        Math.cos(other.object.rotation.y - car.object.rotation.y) > 0.5 &&
        isAhead(car, other.object) &&
        !isAhead(other, car.object),
    )

  // 앞을 가로막은 차나 주민이 있는지, 교차로에 먼저 들어간 차가 있는지 본다
  const isBlocked = (car, people) => {
    if (getOthers(car).some(({ object }) => isAhead(car, object))) return true
    if (people.some((person) => person.visible && isAhead(car, person))) return true

    if (car.isParking || car.length - car.moved > 0.8) return false
    const next = move(...car.cell, car.side)
    if (getSides(...next).length < 3) return false
    return getOthers(car).some((other) => !other.isParked && other.cell.join() === next.join())
  }

  // 그 시각에 돌아다닐 주차장 차의 수. 출퇴근 시간에는 모두, 밤에는 없고, 나머지는 3분의 1이다
  const countDriving = (date) => {
    const { isNight, isRush } = getDayPart(date)
    return isNight ? 0 : isRush ? parkingCars : Math.round(parkingCars / 3)
  }

  // 처음에는 돌아다닐 차를 길 곳곳에 흩어 놓는다
  cars.slice(0, countDriving(new Date())).forEach((car, i) => {
    car.isParked = false
    enter(car, car.gate, getExitSide(car), false)
    for (let step = 0; step < 40; step++) {
      if (!canDrive(...move(...car.cell, car.side))) break
      enter(car, move(...car.cell, car.side), car.side, false)
      car.moved = car.length * Math.random()
      place(car)
      if (step > i * 2 && isClear(car, car.object.position, 3)) break
    }
  })

  // 놀러 오는 차는 성문 바로 밖에서 들어오기 시작한다
  if (!getDayPart(new Date()).isNight) {
    cars.slice(parkingCars).forEach((car, i) => {
      const { cells, inward } = roads[i]
      Object.assign(car, { isAway: false, waited: 0 })
      car.object.visible = true
      enter(car, cells[2 + i * 2], inward, false)
      place(car)
    })
  }

  // 차를 조금 움직인다
  // - seconds: 지난 시간(초), date: 지금 시각, people: 길을 걷는 주민의 3D 모델
  const update = (seconds, date, people) => {
    const driving = countDriving(date)
    cars.forEach((car, i) => {
      const isGoingHome = car.isVisitor ? getDayPart(date).isNight : i >= driving

      // 마을 밖에 있는 차는 조금 뒤에 다시 들어온다. 놀러 오는 차는 밤에 오지 않는다
      if (car.isAway) {
        car.awayFor -= seconds
        if (car.awayFor <= 0 && !(car.isVisitor && isGoingHome)) comeBack(car, isGoingHome)
        return
      }

      // 주차한 차는 나올 길이 비었을 때 한 대씩 후진해서 나온다
      if (car.isParked) {
        const side = getExitSide(car)
        const exit = getLane(car.gate, side, -1)
        const isTurn = !cars.some((other) => other.isLeaving && other.gate.join() === car.gate.join())
        if (isGoingHome || !isTurn || !isClear(car, exit, 3.5)) return
        Object.assign(car, { isParked: false, cell: car.gate, side, speed: 0, waited: 0 })
        setPath(car, createPath(exit, side, car.slot, car.inside), true)
      }

      const isStopped = !car.isLeaving && isBlocked(car, people)
      car.waited = Math.max(0, car.waited + (isStopped ? seconds : -seconds))
      const mustStop = isStopped && (car.waited < PATIENCE || isFollowing(car))
      const cruising = outside.has(car.cell.join()) ? OUTSIDE_SPEED : SPEED
      const limit = mustStop ? 0 : car.isLeaving || car.isParking ? REVERSE_SPEED : cruising
      car.speed += THREE.MathUtils.clamp(limit - car.speed, -seconds * 5, seconds * 1.3)
      car.moved += car.speed * seconds
      place(car)
      if (car.moved < car.length) return

      if (car.isParking) Object.assign(car, { isParked: true, isParking: false })
      else if (car.isLeaving) enter(car, car.gate, car.side, false)
      else if (!canDrive(...move(...car.cell, car.side))) leave(car)
      else enter(car, move(...car.cell, car.side), car.side, isGoingHome)
    })
  }
  return { group, update }
}
