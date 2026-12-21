import * as THREE from 'three'
import cloudUrl from '../../../../assets/corp-home/cloud.webp'
import { GLOW_STOPS, RAY_STOPS, SHOOTING_STAR_COLOR, STAR_COLORS } from './spaceColors.js'

const { smoothstep } = THREE.MathUtils

const STAR_COUNT = 15400
const CLOUD_COUNT = 112
// 카메라에서 이보다 가까운 별은 그리지 않는다
const NEAR_LIMIT = 4.5
// 매번 같은 하늘이 나오게 하는 난수 시작값
const SEED = 691231

const POINT_VERTEX = `
attribute float aSize; attribute float aOpacity; attribute vec3 aColor;
uniform float uFocal; varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vColor = aColor; vAlpha = aOpacity;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * uFocal / max(1., -mv.z) * 3.6, 1.5, 64.);
}`

const POINT_FRAGMENT = `
varying vec3 vColor; varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord.xy * 2. - 1.; float r = length(p);
  float k = exp(-r * r * 22.); float halo = exp(-r * r * 5.5) * .15;
  float c = (k + halo) * (1. - smoothstep(.67, 1., r)) * vAlpha;
  if (c < .002) discard;
  gl_FragColor = vec4(vColor * (1. + k * .25), c);
}`

const TRAIL_VERTEX = `
attribute float aAlpha; varying float vAlpha;
void main() { vAlpha = aAlpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`

const TRAIL_FRAGMENT = `
varying float vAlpha;
void main() { gl_FragColor = vec4(.72, .84, 1., vAlpha); }`

const ADDITIVE = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }

function createRandom(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// -range ~ range 사이로 되감는다. 별이 카메라 둘레를 끝없이 채우게 한다
function wrap(value, range) {
  return value - 2 * range * Math.round(value / (2 * range))
}

function drawCanvas(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  return canvas
}

function createTexture(image) {
  const texture = new THREE.CanvasTexture(image)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// 밝은 별과 별똥별 머리에 쓰는 빛 번짐 그림
function drawGlow() {
  return drawCanvas(128, (context, size) => {
    const center = size / 2
    const glow = context.createRadialGradient(center, center, 0, center, center, center)
    GLOW_STOPS.forEach(([offset, color]) => glow.addColorStop(offset, color))
    context.fillStyle = glow
    context.fillRect(0, 0, size, size)
    context.translate(center, center)

    for (let i = 0; i < 4; i++) {
      context.save()
      context.rotate((i * Math.PI) / 2)
      const length = i % 2 === 0 ? 54 : 43
      const ray = context.createLinearGradient(0, 0, length, 0)
      RAY_STOPS.forEach(([offset, color]) => ray.addColorStop(offset, color))
      context.fillStyle = ray
      context.beginPath()
      context.moveTo(0, -2.4)
      context.quadraticCurveTo(7, -0.4, length, 0)
      context.quadraticCurveTo(7, 0.4, 0, 2.4)
      context.closePath()
      context.fill()
      context.restore()
    }
  })
}

// 성운 구름 그림의 네 가장자리를 투명하게 흐린다
function fadeEdges(image) {
  const canvas = document.createElement('canvas')
  const width = (canvas.width = image.naturalWidth)
  const height = (canvas.height = image.naturalHeight)
  const context = canvas.getContext('2d')
  context.drawImage(image, 0, 0)
  context.globalCompositeOperation = 'destination-in'
  for (const fade of [context.createLinearGradient(0, 0, width, 0), context.createLinearGradient(0, 0, 0, height)]) {
    fade.addColorStop(0, 'transparent')
    fade.addColorStop(0.15, 'black')
    fade.addColorStop(0.85, 'black')
    fade.addColorStop(1, 'transparent')
    context.fillStyle = fade
    context.fillRect(0, 0, width, height)
  }
  return canvas
}

function dynamicAttribute(array, itemSize) {
  return new THREE.BufferAttribute(array, itemSize).setUsage(THREE.DynamicDrawUsage)
}

// 별, 별 꼬리, 성운 구름, 별똥별을 scene에 넣고 { update, setFocal, dispose }를 돌려준다
// onCloudsLoaded: 성운 구름 그림을 다 받았을 때 부른다
export function createStarField(scene, onCloudsLoaded) {
  const random = createRandom(SEED)
  const randomAnchor = (radius) => ({
    radius,
    anchor: new THREE.Vector3().set(
      (2 * random() - 1) * radius,
      (2 * random() - 1) * radius,
      (2 * random() - 1) * radius,
    ),
    world: new THREE.Vector3(),
  })

  const glowTexture = createTexture(drawGlow())
  let cloudTexture = createTexture(drawCanvas(1, () => {}))

  const clouds = []
  for (let i = 0; i < CLOUD_COUNT; i++) {
    const cloud = randomAnchor(i % 2 ? 195 : 115)
    cloud.rotation = (random() - 0.5) * 2.8
    cloud.opacity = 0.21 + random() * 0.21
    cloud.size = cloud.radius * (0.24 + random() * 0.23)
    const material = new THREE.SpriteMaterial({
      map: cloudTexture,
      transparent: true,
      depthWrite: false,
      rotation: cloud.rotation,
      toneMapped: false,
    })
    cloud.sprite = new THREE.Sprite(material)
    cloud.sprite.scale.set(cloud.size * 1.78, cloud.size, 1)
    cloud.sprite.frustumCulled = false
    scene.add(cloud.sprite)
    clouds.push(cloud)
  }

  const stars = []
  for (let i = 0; i < STAR_COUNT; i++) {
    const near = i < 1000
    const mid = !near && i < 4000
    const star = randomAnchor(near ? 59 : mid ? 135 : 255)
    const vivid = random() < (near ? 0.64 : mid ? 0.12 : 0.038)
    star.near = near
    star.mid = mid
    star.vivid = vivid
    star.unit = vivid ? 0.093 + random() * 0.14 : 0.025 + Math.pow(random(), 3.8) * 0.078
    star.color = STAR_COLORS[Math.floor(random() * STAR_COLORS.length)]
    star.phase = random() * Math.PI * 2
    star.speed = 0.65 + random() * 1.55
    star.alpha = vivid ? 0.91 : 0.45 + random() * 0.48
    star.trailAlpha = 0
    stars.push(star)
  }

  const positions = new Float32Array(STAR_COUNT * 3)
  const sizes = new Float32Array(STAR_COUNT)
  const opacities = new Float32Array(STAR_COUNT)
  const colors = new Float32Array(STAR_COUNT * 3)
  const pointGeometry = new THREE.BufferGeometry()
  pointGeometry.setAttribute('position', dynamicAttribute(positions, 3))
  pointGeometry.setAttribute('aSize', dynamicAttribute(sizes, 1))
  pointGeometry.setAttribute('aOpacity', dynamicAttribute(opacities, 1))
  pointGeometry.setAttribute('aColor', dynamicAttribute(colors, 3))
  const pointMaterial = new THREE.ShaderMaterial({
    uniforms: { uFocal: { value: 1 } },
    vertexShader: POINT_VERTEX,
    fragmentShader: POINT_FRAGMENT,
    ...ADDITIVE,
  })
  const points = new THREE.Points(pointGeometry, pointMaterial)
  points.frustumCulled = false
  scene.add(points)

  // 가까운 밝은 별 뒤로 짧은 꼬리를 그린다. 꼬리 끝은 투명하고 별 쪽이 진하다
  const trailStars = stars.filter((star) => star.near || (star.mid && star.vivid))
  const trailPositions = new Float32Array(trailStars.length * 6)
  const trailAlphas = new Float32Array(trailStars.length * 2)
  const trailGeometry = new THREE.BufferGeometry()
  trailGeometry.setAttribute('position', dynamicAttribute(trailPositions, 3))
  trailGeometry.setAttribute('aAlpha', dynamicAttribute(trailAlphas, 1))
  const trailMaterial = new THREE.ShaderMaterial({
    vertexShader: TRAIL_VERTEX,
    fragmentShader: TRAIL_FRAGMENT,
    ...ADDITIVE,
  })
  const trails = new THREE.LineSegments(trailGeometry, trailMaterial)
  trails.frustumCulled = false
  scene.add(trails)

  const shotHead = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, opacity: 0, ...ADDITIVE }))
  scene.add(shotHead)
  const shotPositions = new Float32Array(6)
  const shotGeometry = new THREE.BufferGeometry()
  shotGeometry.setAttribute('position', new THREE.BufferAttribute(shotPositions, 3))
  const shotMaterial = new THREE.LineBasicMaterial({
    color: SHOOTING_STAR_COLOR,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const shotTail = new THREE.Line(shotGeometry, shotMaterial)
  shotTail.frustumCulled = false
  scene.add(shotTail)

  const cloudImage = new Image()
  cloudImage.onload = () => {
    const previous = cloudTexture
    cloudTexture = createTexture(fadeEdges(cloudImage))
    for (const cloud of clouds) {
      cloud.sprite.material.map = cloudTexture
      cloud.sprite.material.needsUpdate = true
    }
    previous.dispose()
    onCloudsLoaded()
  }
  cloudImage.src = cloudUrl

  const view = new THREE.Vector3()
  const forward = new THREE.Vector3()
  const tail = new THREE.Vector3()
  const shotStart = new THREE.Vector3()
  const shotEnd = new THREE.Vector3()

  // 카메라 둘레로 되감은 위치를 world에 넣고, 카메라에서 본 위치는 view에 남긴다. 반경 끝에 가까울수록 0
  const placeAround = (item, camera) => {
    const { anchor, radius, world } = item
    const origin = camera.position
    world.set(wrap(anchor.x - origin.x, radius), wrap(anchor.y - origin.y, radius), wrap(anchor.z - origin.z, radius))
    const distance = world.length()
    world.add(origin)
    view.copy(world).applyMatrix4(camera.matrixWorldInverse)
    item.depth = -view.z
    return 1 - smoothstep(distance, radius * 0.74, radius)
  }

  const updateStars = (camera, time, halfWidth, halfHeight) => {
    let count = 0
    for (const star of stars) {
      const fade = placeAround(star, camera)
      star.trailAlpha = 0
      const outside =
        Math.abs(view.x) > star.depth * halfWidth * 1.2 || Math.abs(view.y) > star.depth * halfHeight * 1.2
      if (!fade || star.depth <= NEAR_LIMIT || outside) continue

      const twinkle = 0.94 + 0.06 * Math.sin(time * star.speed + star.phase)
      const opacity = star.alpha * fade * twinkle * smoothstep(star.depth, NEAR_LIMIT, 14)
      opacities[count] = opacity
      if (star.vivid && (star.near || star.mid)) {
        star.trailAlpha = opacity * (1 - smoothstep(star.depth, 10, 45)) * 0.34
      }
      star.world.toArray(positions, count * 3)
      colors.set(star.color, count * 3)
      sizes[count] = star.unit
      count++
    }

    pointGeometry.setDrawRange(0, count)
    for (const attribute of Object.values(pointGeometry.attributes)) {
      attribute.clearUpdateRanges()
      attribute.addUpdateRange(0, count * attribute.itemSize)
      attribute.needsUpdate = true
    }
  }

  const updateTrails = () => {
    trailStars.forEach((star, i) => {
      trailAlphas[i * 2 + 1] = star.trailAlpha
      if (!star.trailAlpha) return
      tail
        .copy(star.world)
        .addScaledVector(forward, 0.48)
        .toArray(trailPositions, i * 6)
      star.world.toArray(trailPositions, i * 6 + 3)
    })
    trailGeometry.attributes.position.needsUpdate = true
    trailGeometry.attributes.aAlpha.needsUpdate = true
  }

  const updateClouds = (camera, halfWidth, halfHeight, cloudFade) => {
    for (const cloud of clouds) {
      const fade = placeAround(cloud, camera) * smoothstep(cloud.depth, 12, 48)
      const margin = cloud.size * 1.04
      const { sprite } = cloud
      sprite.visible =
        fade > 0 &&
        Math.abs(view.x) < cloud.depth * halfWidth + margin &&
        Math.abs(view.y) < cloud.depth * halfHeight + margin
      if (!sprite.visible) continue
      sprite.position.copy(cloud.world)
      sprite.material.opacity = cloud.opacity * fade * cloudFade
    }
  }

  // 12.4초마다 1.45초 동안 화면 오른쪽 위에서 왼쪽 아래로 별똥별이 지나간다
  const updateShootingStar = (camera, time, halfHeight) => {
    const phase = (time + 4.4) % 12.4
    if (phase >= 1.45) {
      shotTail.material.opacity = 0
      shotHead.material.opacity = 0
      return
    }
    const progress = phase / 1.45
    const depth = -65
    const spread = halfHeight * 65
    const x = spread * camera.aspect * (0.95 - progress * 1.25)
    const y = spread * (0.64 - progress * 0.45)
    shotStart.set(x + spread * camera.aspect * 0.24, y + spread * 0.09, depth).applyMatrix4(camera.matrixWorld)
    shotEnd.set(x, y, depth).applyMatrix4(camera.matrixWorld)
    shotStart.toArray(shotPositions)
    shotEnd.toArray(shotPositions, 3)
    shotGeometry.attributes.position.needsUpdate = true

    const brightness = Math.sin(progress * Math.PI)
    shotTail.material.opacity = 0.65 * brightness
    shotHead.material.opacity = 0.83 * brightness
    shotHead.position.copy(shotEnd)
    shotHead.scale.set(0.85, 0.85, 1)
  }

  return {
    // 카메라 위치에 맞춰 별을 다시 배치한다. cloudFade는 성운 구름이 나타난 정도(0~1)
    update(camera, time, cloudFade) {
      camera.getWorldDirection(forward)
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const halfWidth = halfHeight * camera.aspect
      updateStars(camera, time, halfWidth, halfHeight)
      updateTrails()
      updateClouds(camera, halfWidth, halfHeight, cloudFade)
      updateShootingStar(camera, time, halfHeight)
    },

    // 별 크기를 화면 해상도에 맞춘다
    setFocal(focal) {
      pointMaterial.uniforms.uFocal.value = focal
    },

    dispose() {
      cloudImage.onload = null
      for (const cloud of clouds) cloud.sprite.material.dispose()
      for (const item of [pointGeometry, pointMaterial, trailGeometry, trailMaterial, shotGeometry, shotMaterial]) {
        item.dispose()
      }
      shotHead.material.dispose()
      glowTexture.dispose()
      cloudTexture.dispose()
    },
  }
}
