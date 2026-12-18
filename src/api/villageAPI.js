// 임시 아이템 하나. 응답의 items에 들어가는 모양과 같다
const createSampleItem = (villageItemId, itemId, name, tab, modelName, x, y) => ({
  villageItemId,
  itemId,
  name,
  tab,
  modelName,
  x,
  y,
  direction: 0,
})

// 화면 확인용 임시 데이터. 응답 모양은 API 명세와 같다
// - totalPoint: 지금까지 받은 포인트, balance: 지금 쓸 수 있는 포인트
// - nextLevelPoint: 다음 레벨이 되는 포인트, pointToNextLevel: 다음 레벨까지 남은 포인트. 가장 높은 레벨이면 둘 다 null
// - landSize: 땅의 한 변 칸 수, items: 내가 가진 아이템
// - modelName: 3D 모양 이름, x·y: 놓인 칸(왼쪽 위가 0, 0). 보관함에 있으면 둘 다 null, direction: 90도씩 돌린 횟수(0~3)
const SAMPLE_VILLAGE = {
  version: 0,
  level: 3,
  title: '백엔드 시니어',
  totalPoint: 1840,
  nextLevelPoint: 3000,
  pointToNextLevel: 1160,
  balance: 912,
  landSize: 10,
  fields: [
    { fieldId: 1, fieldName: '백엔드', point: 840 },
    { fieldId: 2, fieldName: '프론트엔드', point: 420 },
    { fieldId: 3, fieldName: '데이터', point: 200 },
    { fieldId: 4, fieldName: 'AI', point: 250 },
    { fieldId: 5, fieldName: 'DevOps', point: 130 },
    { fieldId: 6, fieldName: '보안', point: 0 },
  ],
  items: [
    createSampleItem(1, 1, '유리 사옥', 'BUILDING', 'glass-office', 0, 0),
    createSampleItem(2, 2, '벽돌 로프트', 'BUILDING', 'brick-loft', 2, 0),
    createSampleItem(3, 3, '하늘 정원 타워', 'BUILDING', 'sky-garden', 4, 0),
    createSampleItem(4, 4, '모던 주택', 'BUILDING', 'modern-house', 0, 2),
    createSampleItem(5, 5, '빨간 지붕 집', 'BUILDING', 'cottage', 2, 2),
    createSampleItem(6, 6, '지중해 저택', 'BUILDING', 'villa', 4, 2),
    createSampleItem(7, 7, '데이터센터', 'BUILDING', 'data-center', 6, 0),
    createSampleItem(8, 8, '유리 돔 연구소', 'BUILDING', 'dome-lab', 8, 0),
    createSampleItem(9, 9, 'AI 코어 타워', 'BUILDING', 'core-tower', 6, 2),
    createSampleItem(10, 10, '성벽', 'BUILDING', 'wall', 3, 8),
    createSampleItem(11, 11, '정원 성문', 'BUILDING', 'garden-gate', 4, 8),
    createSampleItem(12, 12, '별빛 수호탑', 'BUILDING', 'star-beacon', 8, 2),
    createSampleItem(13, 13, '카페', 'SHOP', 'cafe', 0, 4),
    createSampleItem(14, 14, '빵집', 'SHOP', 'bakery', 2, 4),
    createSampleItem(15, 15, '서점', 'SHOP', 'bookshop', 4, 4),
    createSampleItem(16, 16, '꽃집', 'SHOP', 'florist', 6, 4),
    createSampleItem(17, 17, '아이스크림 가게', 'SHOP', 'ice-cream-shop', 8, 4),
    createSampleItem(18, 18, '벚나무', 'NATURE', 'cherry-tree', 9, 2),
    createSampleItem(19, 19, '나무와 벤치', 'NATURE', 'tree-bench', 9, 6),
    createSampleItem(20, 20, '소나무 숲', 'NATURE', 'pine-grove', 9, 0),
    createSampleItem(21, 24, '튤립 꽃밭', 'PROP', 'tulip-garden', 0, 6),
    createSampleItem(22, 25, '파라솔 쉼터', 'PROP', 'parasol-rest', 2, 6),
    createSampleItem(23, 26, '벤치 쉼터', 'PROP', 'bench-rest', 4, 6),
    createSampleItem(24, 27, '텃밭', 'PROP', 'vegetable-garden', 6, 6),
    createSampleItem(25, 28, '놀이터', 'PROP', 'playground', 8, 6),
    createSampleItem(26, 29, '오리 동상', 'PROP', 'duck-statue', 0, 8),
    createSampleItem(27, 30, '주차장', 'PROP', 'parking-lot', 8, 8),
    createSampleItem(28, 10, '성벽', 'BUILDING', 'wall', 5, 8),
  ],
}

// GET: 내 마을 불러오기. { version, level, title, totalPoint, nextLevelPoint, pointToNextLevel, balance, landSize, fields, items }를 돌려준다
// TODO: API가 나오면 GET /api/users/me/village 호출로 바꾸고 SAMPLE_VILLAGE와 createSampleItem을 지운다
export async function getMyVillage() {
  return SAMPLE_VILLAGE
}
