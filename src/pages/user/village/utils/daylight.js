// 시각에 따라 달라지는 것. 하늘의 밝기와 주민·차의 하루를 기기 시각으로 정한다

const RADIAN = Math.PI / 180

// 해의 높이를 재는 위도. 위치 권한을 묻지 않고 서울로 정해 둔다
const LATITUDE = 37.57 * RADIAN

// value가 from~to 사이에서 0에서 1로 부드럽게 바뀐다
const smooth = (value, from, to) => {
  const ratio = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return ratio * ratio * (3 - 2 * ratio)
}

// 그 시각의 하늘. 날짜로 해의 높이를 계산해서 계절마다 해 지는 시각이 다르다
// - night: 밤 정도(0 낮 ~ 1 밤), sunset: 노을 정도(0~1), side: 해가 있는 쪽(-1 동쪽 ~ 1 서쪽)
export function getDaylight(date) {
  // 2000년 1월 1일부터 지난 날 수로 해의 위치를 어림한다
  const days = date / 86400000 - 10957.5
  const orbit = (357.529 + 0.98560028 * days) * RADIAN
  const path = (280.459 + 0.98564736 * days + 1.915 * Math.sin(orbit) + 0.02 * Math.sin(2 * orbit)) * RADIAN
  const tilt = 23.439 * RADIAN
  const declination = Math.asin(Math.sin(tilt) * Math.sin(path))
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(path), Math.cos(path))

  // 경도는 기기의 시간대로 어림한다. 한국은 서울의 경도를 쓴다
  const offset = date.getTimezoneOffset()
  const longitude = offset === -540 ? 126.98 : -offset / 4
  const turned = ((18.697375 + 24.06570983 * days) * 15 + longitude) * RADIAN - ascension
  const hourAngle = Math.atan2(Math.sin(turned), Math.cos(turned))
  const height =
    Math.asin(
      Math.sin(LATITUDE) * Math.sin(declination) + Math.cos(LATITUDE) * Math.cos(declination) * Math.cos(hourAngle),
    ) / RADIAN

  return {
    night: 1 - smooth(height, -7, 5),
    sunset: smooth(height, -8, 0) * (1 - smooth(height, 5, 18)),
    side: Math.min(1, Math.max(-1, hourAngle / 1.5)),
  }
}

// 지금이 하루 가운데 어느 때인지 알려 준다
// - isNight: 밤(22시~6시), isRush: 평일 출퇴근 시간(7시~9시 30분, 17시~19시 30분)
// - isWork: 평일에 회사에 있는 시간(6시~17시), isWeekend: 주말
export function getDayPart(date) {
  const hour = date.getHours() + date.getMinutes() / 60
  const isWeekend = date.getDay() % 6 === 0
  return {
    isNight: hour >= 22 || hour < 6,
    isRush: !isWeekend && ((hour >= 7 && hour < 9.5) || (hour >= 17 && hour < 19.5)),
    isWork: !isWeekend && hour >= 6 && hour < 17,
    isWeekend,
  }
}
