import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// 3D 모델 파일의 주소 목록. 파일 이름은 서버가 주는 modelName과 같다
// 레벨에 따라 모양이 바뀌는 것은 cafe-1.glb ~ cafe-4.glb처럼 레벨마다 파일이 있다
const MODEL_URLS = import.meta.glob('/src/assets/village/*.glb', { eager: true, query: '?url', import: 'default' })
const getUrl = (fileName) => MODEL_URLS[`/src/assets/village/${fileName}.glb`]

// 모델 파일을 읽는 도구. 파일 크기를 줄이려고 압축해 두어서 푸는 도구도 같이 쓴다
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

// 모델 하나를 불러온다. 파일이 없거나 불러오지 못하면 null이다
// - level: 내 레벨. 레벨 0도 레벨 1과 같은 모양이다
// - cache: 한 번 불러온 모델을 모아 둔 Map. 같은 건물은 다시 불러오지 않는다
export function loadModel(modelName, level, cache) {
  const url = getUrl(`${modelName}-${Math.max(1, level)}`) ?? getUrl(modelName)
  if (!url) return null
  if (!cache.has(url)) {
    const loading = loader
      .loadAsync(url)
      .then(({ scene, animations }) => Object.assign(prepareModel(scene), { animations }))
      .catch(() => {
        // 다음에 다시 불러올 수 있게 지운다
        cache.delete(url)
        return null
      })
    cache.set(url, loading)
  }
  return cache.get(url)
}

// 그림자를 켜고, 카메라가 꼭대기까지 담을 수 있게 높이를 적어 둔다
function prepareModel(model) {
  model.traverse((object) => {
    // 불빛과 바닥 그림자를 그린 판에는 그림자가 생기지 않는다
    const isPlate = ['glow', 'shade'].includes(object.material?.name)
    object.castShadow = !isPlate
    object.receiveShadow = !isPlate
  })
  model.userData.height = new THREE.Box3().setFromObject(model).max.y
  return model
}
