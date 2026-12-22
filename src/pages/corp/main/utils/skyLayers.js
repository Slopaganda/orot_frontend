import * as THREE from 'three'
import nebulaUrl from '../../../../assets/corp-home/nebula.webp'
import nebulaAltUrl from '../../../../assets/corp-home/nebula-alt.webp'

// 그림 가장자리를 둥글게 흐린다
const MASK = 'radial-gradient(ellipse closest-side, #000 51%, transparent 100%)'

// 정면에서 이만큼 넘게 돌아간 그림은 숨긴다 (회전 행렬의 z축 성분)
const BACK_LIMIT = -0.72

// 성운 그림 20장을 카메라 둘레에 돌려 세운다. 카메라가 돌면 하늘도 같이 돌아 보인다
// container 안을 비우고 그림을 넣은 뒤 { resize, place }를 돌려준다
export function createSkyLayers(container) {
  const { degToRad } = THREE.MathUtils
  const faces = []
  container.replaceChildren()

  for (const tilt of [90, -90, 44, -44, 0]) {
    const count = Math.abs(tilt) === 90 ? 1 : 6
    for (let i = count - 1; i >= 0; i--) {
      const face = document.createElement('div')
      face.className = 'pointer-events-none absolute bg-center bg-no-repeat'
      Object.assign(face.style, {
        backgroundImage: `url("${nebulaUrl}")`,
        backgroundSize: '100% 100%',
        maskImage: MASK,
      })

      if ((i + Math.abs(tilt) / 44) % 3 === 1) {
        face.style.backgroundImage = `url("${nebulaAltUrl}")`
      } else if (i || tilt) {
        Object.assign(face.style, {
          backgroundSize: `${116 + i * 8}% auto`,
          backgroundPosition: `${i % 2 ? 'left' : 'right'} center`,
          opacity: '0.82',
        })
      }
      container.append(face)

      const turn = degToRad((i * 360) / count + (tilt ? 30 : 0))
      const roll = degToRad((i * 73 + tilt * 3) % 43)
      const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(degToRad(tilt), turn, roll, 'YXZ'))
      faces.push({ face, rotation })
    }
  }

  const inverse = new THREE.Quaternion()
  const relative = new THREE.Quaternion()
  const matrix = new THREE.Matrix4()

  return {
    // 그림 크기를 화면 높이에 맞춘다
    resize(height) {
      for (const { face } of faces) {
        Object.assign(face.style, {
          width: `${height * 2.06}px`,
          height: `${height * 1.32}px`,
          left: `calc(50% - ${height * 1.03}px)`,
          top: `calc(50% - ${height * 0.66}px)`,
        })
      }
    },

    // 카메라가 바라보는 방향에 맞춰 그림을 돌린다. perspective는 CSS 원근 거리(px)
    place(camera, perspective) {
      inverse.copy(camera.quaternion).invert()
      for (const { face, rotation } of faces) {
        relative.multiplyQuaternions(inverse, rotation)
        relative.x *= -1
        relative.z *= -1
        matrix.makeRotationFromQuaternion(relative)

        const visible = matrix.elements[10] > BACK_LIMIT
        face.hidden = !visible
        if (visible) {
          face.style.transform =
            `perspective(${perspective}px) translateZ(${perspective}px) ` +
            `matrix3d(${matrix.elements.join(',')}) translateZ(${-perspective}px)`
        }
      }
    },
  }
}
