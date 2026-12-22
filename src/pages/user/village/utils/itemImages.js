// 상점에서 보여 주는 아이템 그림. 3D 모델을 찍어 둔 파일이고, 파일 이름은 modelName과 같다
const IMAGE_URLS = import.meta.glob('/src/assets/village/shop/*.webp', { eager: true, import: 'default' })

// 아이템 그림의 주소. 그림이 없으면 undefined다
export const getItemImage = (modelName) => IMAGE_URLS[`/src/assets/village/shop/${modelName}.webp`]
