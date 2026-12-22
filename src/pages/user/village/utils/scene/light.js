import * as THREE from 'three'
import { SKY_COLORS } from '../colors.js'
import { getDaylight } from '../daylight.js'

// 밤이 되면 빛나는 재질. [낮의 세기, 밤에 더해지는 세기]. 이름은 모델 파일의 재질 이름이다
const GLOWS = {
  glass: [0, 1.25],
  lamp: [0.15, 3.2],
  neon: [0.35, 2.4],
  strip: [0.45, 1.5],
  guard: [0.4, 1.5],
}

// 햇빛과 하늘빛을 만들어 scene에 넣는다. 돌려받은 update로 시각에 맞춰 바꾼다
// - nightLevel: 밤 정도를 적어 둘 곳. 반딧불이가 같이 쓴다
// - reach: 그림자를 그리는 범위, isSmall: 휴대폰처럼 작은 화면인지
export function createLight(scene, reach, isSmall, nightLevel) {
  const sun = new THREE.DirectionalLight()
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(isSmall ? 2048 : 4096)
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.035
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: -60, far: 110 })

  const sky = new THREE.HemisphereLight()
  scene.add(sun, sky)
  scene.background = new THREE.Color()
  scene.fog = new THREE.Fog()

  // 밝기를 시각에 맞춘다
  const mix = (color, [day, dark], night) => color.set(day).lerp(new THREE.Color(dark), night)
  const update = (date) => {
    const { night, sunset, side } = getDaylight(date)
    nightLevel.value = night

    mix(scene.background, SKY_COLORS.sky, night).lerp(
      new THREE.Color(SKY_COLORS.sky[2]),
      sunset * 0.85 * (1 - night * 0.45),
    )
    scene.fog.color.copy(scene.background)
    scene.environmentIntensity = 0.42 - night * 0.3

    mix(sun.color, SKY_COLORS.sun, night).lerp(new THREE.Color(SKY_COLORS.sun[2]), sunset * 0.75 * (1 - night))
    sun.intensity = 3.1 - night * 2.35
    sun.position.set(THREE.MathUtils.lerp(side * 15, -9, night), 21 - sunset * 9 * (1 - night), 15)
    sun.shadow.intensity = 1 - night * 0.45

    mix(sky.color, SKY_COLORS.above, night)
    mix(sky.groundColor, SKY_COLORS.below, night)
    sky.intensity = 0.95 - night * 0.25

    // 창문과 등을 켠다. glow는 가로등 밑에 번지는 불빛이다
    scene.traverse(({ material }) => {
      const glow = GLOWS[material?.name]
      if (glow) material.emissiveIntensity = glow[0] + glow[1] * night
      if (material?.name === 'glow') material.opacity = night * 0.85
    })
  }
  return { update, dispose: () => sun.dispose() }
}
