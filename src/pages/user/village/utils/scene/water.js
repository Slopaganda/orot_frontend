import * as THREE from 'three'
import { NOISE } from './ground.js'

// 물결. 밝고 어두운 무늬가 천천히 흐르고, 햇빛이 비친 그물 무늬와 반짝임이 얹힌다
const WAVES = `
vec2 w = vWorld.xz;
vec2 drift = vec2(noise(w * .9 + time * .1), noise(w * .9 + 9. - time * .08));
float wave = noise(w * 1.3 + drift + time * .1) * .6 + noise(w * 4. - time * .2) * .4;
float a = 1. - abs(noise(w * 1.7 + drift * 1.4 + time * .13) * 2. - 1.);
float b = 1. - abs(noise(w * 2.1 - drift * 1.2 - time * .11 + 4.) * 2. - 1.);
float web = smoothstep(.8, 1., a) * .55 + smoothstep(.84, 1., b) * .45;
float sparkle = smoothstep(.8, .96, noise(w * vec2(2.2, 7.) + vec2(time * .25, drift.x * 2.)));
diffuseColor.rgb *= .9 + .2 * wave;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .98, .97), web * .3 + sparkle * .3);`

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
