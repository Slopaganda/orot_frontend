import * as THREE from 'three'

// 땅의 높낮이. 내 땅은 평평하고, 바깥에는 개울이 흐르고 멀리 언덕이 있다

// 개울 물의 높이와 너비의 절반
export const STREAM_LEVEL = -0.3
export const STREAM_WIDTH = 1.9

const { smoothstep } = THREE.MathUtils

// 개울 가운데의 x 자리. 내 땅 왼쪽을 굽이치며 지나간다
export const getStreamX = (z, half) => -(half + 13.5) + Math.sin(z * 0.11) * 1.7 + Math.sin(z * 0.043 + 1) * 1.8

// 개울 가운데에서 떨어진 거리
export const getStreamDistance = (x, z, half) => Math.abs(x - getStreamX(z, half))

// 내 땅의 가장자리에서 바깥으로 떨어진 거리. 내 땅 안이면 0보다 작다
export const getOutside = (x, z, half) => Math.max(Math.abs(x), Math.abs(z)) - half

// 마을 밖으로 나가는 가장 가까운 길에서 옆으로 떨어진 거리
// - exits: 마을을 드나드는 곳 목록
export const getRoadDistance = (x, z, half, exits) =>
  Math.min(
    ...exits.map(({ side, line }) => {
      const [along, across] = side % 2 ? [z, x] : [x, z]
      return along * (side < 2 ? 1 : -1) > half ? Math.abs(across - line) : Infinity
    }),
  )

// 길 양옆으로 이만큼은 언덕이 없다
export const ROAD_SIDE = 7

// 그 자리의 땅 높이. 성벽과 길이 놓이는 곳은 평평하다
export function getHeight(x, z, half, exits) {
  const outside = getOutside(x, z, half)
  if (outside <= 5) return 0

  // 언덕. 멀어질수록 높아지고, 개울 둘레에서는 낮아진다
  const roll = Math.sin(x * 0.085 + 1.3) * Math.cos(z * 0.075) + Math.sin(x * 0.041 - z * 0.052 + 2) * 0.9
  const stream = getStreamDistance(x, z, half)
  const flat = smoothstep(getRoadDistance(x, z, half, exits), ROAD_SIDE, 20)
  const hill = Math.max(0, roll + 0.75) * 2.3 * smoothstep(outside, 9, 38) * smoothstep(stream, 3, 14) * flat

  // 개울 바닥
  const bed = 1 - smoothstep(stream, STREAM_WIDTH * 0.45, STREAM_WIDTH * 1.55)
  return hill - bed * 0.95
}

// 나무를 심지 않는 곳. 개울가와 길가다
export const isStreamSide = (x, z, half) => getStreamDistance(x, z, half) < 3.1
export const isRoadSide = (x, z, half, exits) => getRoadDistance(x, z, half, exits) < 3
