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
  totalPoint: 2490,
  nextLevelPoint: 3000,
  pointToNextLevel: 510,
  balance: 297,
  landSize: 10,
  fields: [
    { fieldId: 1, fieldName: '백엔드', point: 1490 },
    { fieldId: 2, fieldName: '프론트엔드', point: 420 },
    { fieldId: 3, fieldName: '데이터', point: 200 },
    { fieldId: 4, fieldName: 'AI', point: 250 },
    { fieldId: 5, fieldName: 'DevOps', point: 130 },
    { fieldId: 6, fieldName: '보안', point: 0 },
  ],
  items: [
    createSampleItem(1, 1, '유리 사옥', 'BUILDING', 'glass-office', 0, 0),
    createSampleItem(2, 2, '벽돌 로프트', 'BUILDING', 'brick-loft', 5, 0),
    createSampleItem(3, 3, '하늘 정원 타워', 'BUILDING', 'sky-garden', 8, 5),
    createSampleItem(4, 4, '모던 주택', 'BUILDING', 'modern-house', 0, 2),
    createSampleItem(5, 5, '빨간 지붕 집', 'BUILDING', 'cottage', 1, 2),
    createSampleItem(6, 6, '지중해 저택', 'BUILDING', 'villa', 6, 2),
    createSampleItem(7, 7, '데이터센터', 'BUILDING', 'data-center', 8, 0),
    createSampleItem(8, 10, '성벽', 'BUILDING', 'wall', 0, 8),
    createSampleItem(9, 10, '성벽', 'BUILDING', 'wall', 0, 9),
    createSampleItem(10, 13, '카페', 'SHOP', 'cafe', 5, 2),
    createSampleItem(11, 14, '빵집', 'SHOP', 'bakery', 5, 3),
    createSampleItem(12, 15, '서점', 'SHOP', 'bookshop', 9, 3),
    createSampleItem(13, 16, '꽃집', 'SHOP', 'florist', 1, 3),
    createSampleItem(14, 17, '아이스크림 가게', 'SHOP', 'ice-cream-shop', 2, 1),
    createSampleItem(15, 18, '벚나무', 'NATURE', 'cherry-tree', 4, 1),
    createSampleItem(16, 18, '벚나무', 'NATURE', 'cherry-tree', 0, 6),
    createSampleItem(17, 19, '나무와 벤치', 'NATURE', 'tree-bench', 3, 0),
    createSampleItem(18, 19, '나무와 벤치', 'NATURE', 'tree-bench', 6, 6),
    createSampleItem(19, 20, '소나무 숲', 'NATURE', 'pine-grove', 6, 0),
    createSampleItem(20, 20, '소나무 숲', 'NATURE', 'pine-grove', 9, 8),
    createSampleItem(21, 42, '호수 나루터', 'NATURE', 'dock-lake', 4, 5),
    createSampleItem(22, 21, '호수', 'NATURE', 'lake', 5, 5),
    createSampleItem(23, 40, '호수 오리', 'NATURE', 'duck-lake', 4, 6),
    createSampleItem(24, 41, '호수 배', 'NATURE', 'boat-lake', 5, 6),
    createSampleItem(25, 21, '호수', 'NATURE', 'lake', 4, 7),
    createSampleItem(26, 22, '분수 호수', 'NATURE', 'fountain-lake', 5, 7),
    createSampleItem(27, 23, '정자 섬', 'NATURE', 'pavilion-island', 2, 8),
    createSampleItem(28, 24, '튤립 꽃밭', 'PROP', 'tulip-garden', 1, 0),
    createSampleItem(29, 25, '파라솔 쉼터', 'PROP', 'parasol-rest', 2, 3),
    createSampleItem(30, 30, '주차장', 'PROP', 'parking-lot', 3, 3),
    createSampleItem(31, 31, '도로', 'ROAD', 'road', 0, 4),
    createSampleItem(32, 31, '도로', 'ROAD', 'road', 2, 4),
    createSampleItem(33, 31, '도로', 'ROAD', 'road', 4, 4),
    createSampleItem(34, 31, '도로', 'ROAD', 'road', 5, 4),
    createSampleItem(35, 31, '도로', 'ROAD', 'road', 6, 4),
    createSampleItem(36, 32, '벚꽃길', 'ROAD', 'blossom-road', 1, 4),
    createSampleItem(37, 32, '벚꽃길', 'ROAD', 'blossom-road', 3, 4),
    createSampleItem(38, 31, '도로', 'ROAD', 'road', 7, 0),
    createSampleItem(39, 31, '도로', 'ROAD', 'road', 7, 1),
    createSampleItem(40, 31, '도로', 'ROAD', 'road', 7, 2),
    createSampleItem(41, 31, '도로', 'ROAD', 'road', 7, 3),
    createSampleItem(42, 31, '도로', 'ROAD', 'road', 7, 4),
    createSampleItem(43, 31, '도로', 'ROAD', 'road', 7, 5),
    createSampleItem(44, 31, '도로', 'ROAD', 'road', 7, 7),
    createSampleItem(45, 33, '별빛 거리', 'ROAD', 'star-road', 7, 6),
    createSampleItem(46, 33, '별빛 거리', 'ROAD', 'star-road', 7, 8),
    createSampleItem(47, 31, '도로', 'ROAD', 'road', 8, 4),
    createSampleItem(48, 31, '도로', 'ROAD', 'road', 9, 4),
    createSampleItem(49, 34, '시계탑 광장', 'LANDMARK', 'clock-tower', 6, 3),
    createSampleItem(50, 35, '대관람차', 'LANDMARK', 'ferris-wheel', 9, 1),
    createSampleItem(51, 36, '로켓 발사대', 'LANDMARK', 'rocket-pad', 9, 6),
    createSampleItem(52, 37, '동화 성', 'LANDMARK', 'castle', 2, 6),
    createSampleItem(53, 38, '풍차 섬', 'LANDMARK', 'windmill-island', 4, 8),
    createSampleItem(54, 39, '열기구 거리', 'LANDMARK', 'balloon-street', 7, 9),
  ],
}

// GET: 내 마을 불러오기. { version, level, title, totalPoint, nextLevelPoint, pointToNextLevel, balance, landSize, fields, items }를 돌려준다
// TODO: API가 나오면 GET /api/users/me/village 호출로 바꾸고 SAMPLE_VILLAGE와 createSampleItem을 지운다
export async function getMyVillage() {
  return SAMPLE_VILLAGE
}
