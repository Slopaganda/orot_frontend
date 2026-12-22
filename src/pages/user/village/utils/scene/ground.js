import * as THREE from 'three'
import { GRASS_DARK, GRASS_LIGHT } from '../colors.js'

// 한 칸의 길이. 3D 공간에서 쓰는 단위다
export const CELL = 4

// 자리(p)마다 0~1 사이의 부드러운 무늬 값을 주는 셰이더 함수
export const NOISE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`

// 그림 파일 없이 풀밭의 결을 그린다. r은 자리를 비스듬히 돌린 값이라 무늬가 줄 맞춰 보이지 않는다
// 내 땅(half_ 안쪽)보다 바깥을 조금 어둡게 칠해 경계가 보인다
const GRASS = `
vec2 w = vWorld.xz;
vec2 r = mat2(.8, .6, -.6, .8) * w;
float big = noise(w * 1.1) * .6 + noise(w * 3.7) * .4;
float fine = noise(w * 17.) * .6 + noise(w * 41.) * .4;
vec3 grass = diffuse * (.86 + .2 * big) * (.9 + .2 * fine);
float patchy = smoothstep(.2, .8, noise(r * .31) * .65 + noise(w * .13 + 5.) * .35);
grass *= mix(vec3(1.), lightGrass / diffuse, patchy);
grass = mix(grass, grass * vec3(1.12, 1.06, .82), smoothstep(.55, .8, noise(r * .8 + 7.)));
float outside = max(abs(w.x), abs(w.y)) - half_;
grass *= mix(vec3(1.), vec3(.86, .93, .84), smoothstep(0., 3.5, outside + (noise(w * .7) - .5) * 2.));
diffuseColor.rgb = grass;`

// 땅. 내 땅과 바깥 풀밭을 한 장으로 깐다
// - landSize: 내 땅 한 변의 칸 수 (5, 7, 10, 14)
export function createGround(landSize) {
  const material = new THREE.MeshStandardMaterial({ color: GRASS_DARK, roughness: 0.95 })

  // three가 만든 셰이더에 풀밭 무늬를 끼워 넣는다
  material.onBeforeCompile = (shader) => {
    shader.uniforms.half_ = { value: (landSize * CELL) / 2 }
    shader.uniforms.lightGrass = { value: new THREE.Color(GRASS_LIGHT) }
    shader.vertexShader = `varying vec3 vWorld;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.)).xyz;',
    )
    shader.fragmentShader =
      `varying vec3 vWorld; uniform float half_; uniform vec3 lightGrass;${NOISE}\n${shader.fragmentShader}`.replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n{${GRASS}\n}`,
      )
  }

  // 끝은 안개에 가려서 보이지 않는다
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), material)
  ground.receiveShadow = true
  return ground
}
