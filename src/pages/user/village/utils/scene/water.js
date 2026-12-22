import * as THREE from 'three'
import { NOISE } from './ground.js'

// 물결. 밝고 어두운 무늬가 천천히 흐르고, 군데군데 반짝인다
const WAVES = `
vec2 w = vWorld.xz;
float wave = noise(w * 1.6 + time * .12) * .6 + noise(w * 5. - time * .25) * .4;
float sparkle = smoothstep(.66, .95, noise(w * vec2(1.1, 5.) + vec2(time * .1, noise(w * 1.5) * 1.5)));
diffuseColor.rgb = mix(diffuseColor.rgb * (.88 + .24 * wave), vec3(.95, 1., 1.), sparkle * .35);`

// 호수의 물 재질. 물 깊이에 따른 색은 모델 파일에 칠해져 있다
// - time: 흐른 시간(초)
export function createWaterMaterial(time) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = time
    shader.vertexShader = `varying vec3 vWorld;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.)).xyz;',
    )
    shader.fragmentShader = `varying vec3 vWorld; uniform float time;${NOISE}\n${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      `#include <color_fragment>\n{${WAVES}\n}`,
    )
  }
  return material
}
