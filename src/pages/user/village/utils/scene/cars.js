import * as THREE from 'three'
import { getDayPart } from '../daylight.js'
import { CELL } from './ground.js'
import { toPosition } from './items.js'
import { loadModel } from './models.js'
import { countSteps, pickRandom } from './route.js'
import { DIRECTIONS } from './tiles.js'

// 주차장 한 곳의 네 칸에 서는 차와, 주차장 가운데에서 칸까지의 거리
const CAR_MODELS = ['car-yellow', 'car-blue', 'car-orange', 'car-van']
const SLOTS = [-1.23, -0.41, 0.41, 1.23]
const SLOT_DEPTH = -0.76

// 길 가운데에서 오른쪽 차로까지의 거리
const LANE = 0.54

// 가장 빠를 때의 속도와 후진할 때의 속도(1초에 가는 거리)
const SPEED = 1.45
const REVERSE_SPEED = 0.7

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

// 주차장마다 차 네 대를 만든다. 돌려받은 update를 부를 때마다 조금씩 움직인다
// - isRoad: 그 칸이 길인지 알려 주는 함수
// - cache: 한 번 불러온 모델을 모아 둔 Map
export async function createCars(items, landSize, isRoad, cache) {
  const group = new THREE.Group()
  const models = await Promise.all(CAR_MODELS.map((modelName) => loadModel(modelName, 1, cache)))

  const move = (x, y, side) => [x + DIRECTIONS[side][0], y + DIRECTIONS[side][1]]
  // 차가 다닐 수 있는 이웃 칸의 방향
  const getSides = (x, y) => [0, 1, 2, 3].filter((side) => isRoad(...move(x, y, side)))
  const getNext = (x, y) => getSides(x, y).map((side) => move(x, y, side))

  // 칸의 가장자리에서 오른쪽 차로의 자리. step이 -1이면 들어오는 곳, 1이면 나가는 곳이다
  const getLane = ([x, y], side, step) =>
    new THREE.Vector3(toPosition(x, landSize), 0.035, toPosition(y, landSize))
      .addScaledVector(toVector(side), (step * CELL) / 2)
      .addScaledVector(toVector((side + 1) % 4), LANE)

  const cars = []
  const lots = items.filter(({ x, modelName }) => x !== null && modelName === 'parking-lot')
  SLOTS.forEach((slot, i) => {
    for (const { x, y, direction } of lots) {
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
      const gate = move(x, y, front)
      const steps = countSteps([gate], getNext)
      if (!isRoad(...gate) || steps.size < MIN_ROAD) continue
      cars.push({
        object,
        gate,
        slot: object.position.clone(),
        inside: (front + 2) % 4,
        steps,
        isParked: true,
        speed: 0,
        waited: 0,
      })
    }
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
    const sides = getSides(...cell)
    const ahead = sides.filter((next) => next !== back)
    const getDistance = (next) => car.steps.get(move(...cell, next).join())
    if (isGoingHome) car.side = sides.reduce((best, next) => (getDistance(next) < getDistance(best) ? next : best))
    else car.side = pickRandom(ahead.length ? ahead : sides)
    setPath(car, createPath(from, side, getLane(cell, car.side, 1), car.side))
  }

  // 주차장에서 나와 처음 들어설 방향. 주차장 쪽 차로로 나온다
  const getExitSide = (car) => (car.inside + 3) % 4

  // 지금 구간에서 차가 있을 자리와 방향을 맞춘다. 나올 때는 들어가는 길을 거꾸로 간다
  const place = (car) => {
    const ratio = Math.min(1, car.moved / car.length)
    const at = car.isLeaving ? 1 - ratio : ratio
    const { x, z } = car.path.getTangentAt(at)
    car.path.getPointAt(at, car.object.position)
    car.object.rotation.y = Math.atan2(x, z)
  }

  const isClear = (car, position, distance) =>
    cars.every((other) => other === car || other.object.position.distanceTo(position) > distance)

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
    cars.some(
      (other) =>
        other !== car &&
        !other.isParked &&
        Math.cos(other.object.rotation.y - car.object.rotation.y) > 0.5 &&
        isAhead(car, other.object) &&
        !isAhead(other, car.object),
    )

  // 앞을 가로막은 차나 주민이 있는지, 교차로에 먼저 들어간 차가 있는지 본다
  const isBlocked = (car, people) => {
    if (cars.some((other) => other !== car && isAhead(car, other.object))) return true
    if (people.some((person) => person.visible && isAhead(car, person))) return true

    if (car.isParking || car.length - car.moved > 0.8) return false
    const next = move(...car.cell, car.side)
    if (getSides(...next).length < 3) return false
    return cars.some((other) => other !== car && !other.isParked && other.cell.join() === next.join())
  }

  // 그 시각에 돌아다닐 차의 수. 출퇴근 시간에는 모두, 밤에는 없고, 나머지는 3분의 1이다
  const countDriving = (date) => {
    const { isNight, isRush } = getDayPart(date)
    return isNight ? 0 : isRush ? cars.length : Math.round(cars.length / 3)
  }

  // 처음에는 돌아다닐 차를 길 곳곳에 흩어 놓는다
  cars.slice(0, countDriving(new Date())).forEach((car, i) => {
    car.isParked = false
    enter(car, car.gate, getExitSide(car), false)
    for (let step = 0; step < 40; step++) {
      enter(car, move(...car.cell, car.side), car.side, false)
      car.moved = car.length * Math.random()
      place(car)
      if (step > i * 2 && isClear(car, car.object.position, 3)) break
    }
  })

  // 차를 조금 움직인다
  // - seconds: 지난 시간(초), date: 지금 시각, people: 길을 걷는 주민의 3D 모델
  const update = (seconds, date, people) => {
    const driving = countDriving(date)
    cars.forEach((car, i) => {
      const isGoingHome = i >= driving

      // 주차한 차는 나올 길이 비었을 때 후진해서 나온다
      if (car.isParked) {
        const side = getExitSide(car)
        const exit = getLane(car.gate, side, -1)
        if (isGoingHome || !isClear(car, exit, 3.5)) return
        Object.assign(car, { isParked: false, cell: car.gate, side, speed: 0, waited: 0 })
        setPath(car, createPath(exit, side, car.slot, car.inside), true)
      }

      const isStopped = !car.isLeaving && isBlocked(car, people)
      car.waited = Math.max(0, car.waited + (isStopped ? seconds : -seconds))
      const mustStop = isStopped && (car.waited < PATIENCE || isFollowing(car))
      const limit = mustStop ? 0 : car.isLeaving || car.isParking ? REVERSE_SPEED : SPEED
      car.speed += THREE.MathUtils.clamp(limit - car.speed, -seconds * 5, seconds * 1.3)
      car.moved += car.speed * seconds
      place(car)
      if (car.moved < car.length) return

      if (car.isParking) Object.assign(car, { isParked: true, isParking: false })
      else if (car.isLeaving) enter(car, car.gate, car.side, false)
      else enter(car, move(...car.cell, car.side), car.side, isGoingHome)
    })
  }
  return { group, update }
}
