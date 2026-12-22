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
  balance: 337,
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

// 상점의 탭과 아이템. 응답 모양은 API 명세(GET /api/items)와 같다
// - price: 살 때 쓰는 포인트, modelName: 3D 모양 이름
const createSampleGoods = (itemId, name, description, price, modelName) => ({
  itemId,
  name,
  description,
  price,
  modelName,
})
const SAMPLE_SHOP = {
  tabs: [
    {
      tab: 'BUILDING',
      tabName: '건물',
      items: [
        createSampleGoods(1, '유리 사옥', '통유리로 지은 깔끔한 회사', 30, 'glass-office'),
        createSampleGoods(2, '벽돌 로프트', '아치 창과 옥상 물탱크', 60, 'brick-loft'),
        createSampleGoods(3, '하늘 정원 타워', '층마다 정원, 꼭대기엔 벚나무', 100, 'sky-garden'),
        createSampleGoods(4, '모던 주택', '네모난 덩어리를 쌓은 집', 30, 'modern-house'),
        createSampleGoods(5, '빨간 지붕 집', '굴뚝과 꽃 화분, 흰 울타리', 50, 'cottage'),
        createSampleGoods(6, '지중해 저택', '파란 돔과 수영장', 90, 'villa'),
        createSampleGoods(7, '데이터센터', '유리 너머로 서버가 보여요', 30, 'data-center'),
        createSampleGoods(8, '유리 돔 연구소', '삼각 유리로 만든 돔', 60, 'dome-lab'),
        createSampleGoods(9, 'AI 코어 타워', '빛나는 고리가 천천히 돌아요', 110, 'core-tower'),
        createSampleGoods(12, '별빛 수호탑', '꼭대기에서 수정이 빛나요', 70, 'star-beacon'),
      ],
    },
    {
      tab: 'SHOP',
      tabName: '가게',
      items: [
        createSampleGoods(13, '카페', '지붕 위 커피잔과 야외 자리', 25, 'cafe'),
        createSampleGoods(14, '빵집', '커다란 크루아상 간판', 20, 'bakery'),
        createSampleGoods(15, '서점', '책을 엎어 놓은 모양의 지붕', 25, 'bookshop'),
        createSampleGoods(16, '꽃집', '유리 온실과 꽃 화분', 20, 'florist'),
        createSampleGoods(17, '아이스크림 가게', '레벨만큼 아이스크림이 쌓여요', 15, 'ice-cream-shop'),
      ],
    },
    {
      tab: 'NATURE',
      tabName: '자연',
      items: [
        createSampleGoods(18, '벚나무', '분홍 벚나무와 벤치', 5, 'cherry-tree'),
        createSampleGoods(19, '나무와 벤치', '초록 나무 두 그루와 벤치', 5, 'tree-bench'),
        createSampleGoods(20, '소나무 숲', '키가 다른 소나무 세 그루', 5, 'pine-grove'),
        createSampleGoods(21, '호수', '이어 놓으면 넓어져요', 10, 'lake'),
        createSampleGoods(22, '분수 호수', '물줄기가 솟는 3단 분수', 25, 'fountain-lake'),
        createSampleGoods(23, '정자 섬', '연못 가운데 작은 정자', 45, 'pavilion-island'),
        createSampleGoods(40, '호수 오리', '선글라스를 쓴 커다란 오리가 헤엄쳐요', 500, 'duck-lake'),
        createSampleGoods(41, '호수 배', '돛단배가 물결에 흔들려요', 20, 'boat-lake'),
        createSampleGoods(42, '호수 나루터', '물가에 붙는 나무 선착장', 15, 'dock-lake'),
      ],
    },
    {
      tab: 'PROP',
      tabName: '소품',
      items: [
        createSampleGoods(24, '튤립 꽃밭', '다섯 가지 색 튤립', 8, 'tulip-garden'),
        createSampleGoods(25, '파라솔 쉼터', '파라솔 세 개와 테이블', 10, 'parasol-rest'),
        createSampleGoods(26, '벤치 쉼터', '벚나무를 둘러싼 벤치', 10, 'bench-rest'),
        createSampleGoods(27, '텃밭', '당근, 토마토, 호박과 허수아비', 10, 'vegetable-garden'),
        createSampleGoods(28, '놀이터', '미끄럼틀과 시소, 모래밭', 20, 'playground'),
        createSampleGoods(29, '오리 동상', '헤드폰을 쓴 황금 오리', 777, 'duck-statue'),
        createSampleGoods(30, '주차장', '길 앞에 놓으면 차 네 대가 드나들어요', 15, 'parking-lot'),
      ],
    },
    {
      tab: 'ROAD',
      tabName: '길',
      items: [
        createSampleGoods(31, '도로', '이어 놓으면 길이 돼요', 10, 'road'),
        createSampleGoods(32, '벚꽃길', '길 양쪽에 벚나무', 20, 'blossom-road'),
        createSampleGoods(33, '별빛 거리', '밤에 전구가 켜져요', 35, 'star-road'),
      ],
    },
    {
      tab: 'LANDMARK',
      tabName: '명소',
      items: [
        createSampleGoods(34, '시계탑 광장', '네 면 시계와 종, 뾰족지붕', 150, 'clock-tower'),
        createSampleGoods(35, '대관람차', '색색의 칸이 천천히 돌아요', 140, 'ferris-wheel'),
        createSampleGoods(36, '로켓 발사대', '하얀 로켓과 주황 정비탑', 160, 'rocket-pad'),
        createSampleGoods(37, '동화 성', '고깔 지붕 탑이 모인 성', 120, 'castle'),
        createSampleGoods(38, '풍차 섬', '날개가 도는 풍차와 튤립', 80, 'windmill-island'),
        createSampleGoods(39, '열기구 거리', '길 위에 떠 있는 열기구', 70, 'balloon-street'),
      ],
    },
  ],
}

// 포인트 내역 임시 데이터. 응답의 content에 들어가는 모양과 같다
// - type: EARN(받음) 또는 SPEND(씀), 받았으면 문제 정보가, 썼으면 아이템 정보가 채워진다
const createSampleEarn = (point, occurredAt, practiceProblemId, problemTitle, fieldName) => ({
  type: 'EARN',
  point,
  occurredAt,
  practiceProblemId,
  problemTitle,
  fieldName,
  villageItemId: null,
  itemName: null,
})
const createSampleSpend = (point, occurredAt, villageItemId, itemName) => ({
  type: 'SPEND',
  point,
  occurredAt,
  practiceProblemId: null,
  problemTitle: null,
  fieldName: null,
  villageItemId,
  itemName,
})
const SAMPLE_HISTORY = [
  createSampleEarn(30, '2026-12-18T21:40:00', 31, '주문 API의 동시성 문제 해결하기', '백엔드'),
  createSampleSpend(160, '2026-12-18T21:12:00', 51, '로켓 발사대'),
  createSampleEarn(20, '2026-12-17T19:05:00', 27, '검색창 입력 지연 줄이기', '프론트엔드'),
  createSampleEarn(30, '2026-12-16T22:31:00', 24, '추천 모델의 평가 지표 고르기', 'AI'),
  createSampleSpend(140, '2026-12-16T22:02:00', 50, '대관람차'),
  createSampleEarn(10, '2026-12-15T20:48:00', 19, '로그 수집 파이프라인 설계하기', 'DevOps'),
  createSampleEarn(20, '2026-12-14T18:20:00', 15, '결제 테이블 인덱스 고르기', '데이터'),
  createSampleSpend(10, '2026-12-14T18:01:00', 29, '파라솔 쉼터'),
]

// 서버처럼 응답을 조금 늦게 준다. 화면의 기다리는 모습을 확인하려고 쓴다
const wait = () => new Promise((resolve) => setTimeout(resolve, 300))

// 서버가 보내는 에러 모양으로 실패한다. 화면은 errorCode로 이유를 알 수 있다
const fail = (status, code, message) => {
  throw Object.assign(new Error(message), { response: { status, data: { code, message } } })
}

// 아이템 사기를 확인하려고 바꾸는 임시 마을. 새로고침하면 처음으로 돌아간다
let sampleVillage = SAMPLE_VILLAGE
let nextVillageItemId = 100

// GET: 내 마을 불러오기. { version, level, title, totalPoint, nextLevelPoint, pointToNextLevel, balance, landSize, fields, items }를 돌려준다
// TODO: API가 나오면 GET /api/users/me/village 호출로 바꾸고 SAMPLE_VILLAGE와 createSampleItem을 지운다
export async function getMyVillage() {
  await wait()
  return sampleVillage
}

// GET: 상점의 탭과 아이템 목록. { tabs: [{ tab, tabName, items: [{ itemId, name, description, price, modelName }] }] }를 돌려준다
// TODO: API가 나오면 GET /api/items 호출로 바꾸고 SAMPLE_SHOP과 createSampleGoods를 지운다
export async function getShopItems() {
  await wait()
  return SAMPLE_SHOP
}

// POST: 아이템을 사서 (x, y) 칸에 놓는다. 바뀐 마을을 돌려준다
// - version: 불러올 때 받은 마을 버전. 그사이 다른 곳에서 바꿨으면 409로 실패한다
// TODO: API가 나오면 POST /api/users/me/village/items 호출로 바꾸고 아래 확인 코드를 지운다
export async function buyVillageItem({ version, itemId, x, y }) {
  await wait()
  const goods = SAMPLE_SHOP.tabs.flatMap(({ tab, items }) => items.map((item) => ({ ...item, tab })))
  const item = goods.find((goods) => goods.itemId === itemId)
  const { landSize, items, balance } = sampleVillage
  if (version !== sampleVillage.version) fail(409, 'VILLAGE_VERSION_CONFLICT', '마을이 다른 곳에서 바뀌었어요.')
  if (!item) fail(400, 'ITEM_NOT_FOUND', '없는 아이템이에요.')
  if (Math.min(x, y) < 0 || Math.max(x, y) >= landSize) fail(400, 'VILLAGE_OUT_OF_BOUNDS', '땅 밖이에요.')
  if (items.some((placed) => placed.x === x && placed.y === y))
    fail(400, 'VILLAGE_POSITION_TAKEN', '이미 쓰고 있는 칸이에요.')
  if (balance < item.price) fail(400, 'VILLAGE_NOT_ENOUGH_POINT', '포인트가 모자라요.')

  const villageItemId = nextVillageItemId++
  const bought = createSampleItem(villageItemId, itemId, item.name, item.tab, item.modelName, x, y)
  sampleVillage = { ...sampleVillage, version: version + 1, balance: balance - item.price, items: [...items, bought] }
  SAMPLE_HISTORY.unshift(createSampleSpend(item.price, new Date().toISOString(), villageItemId, item.name))
  return sampleVillage
}

// PUT: 꾸민 마을을 한 번에 저장한다. 바뀐 마을을 돌려준다
// - items: 내 아이템 전부의 [{ villageItemId, x, y, direction }]. 보관함에 넣은 아이템은 x, y가 null이다
// TODO: API가 나오면 PUT /api/users/me/village/items 호출로 바꾸고 아래 확인 코드를 지운다
export async function saveVillageItems({ version, items }) {
  await wait()
  const { landSize } = sampleVillage
  const placed = items.filter(({ x, y }) => x !== null || y !== null)
  const cells = new Set(placed.map(({ x, y }) => `${x},${y}`))
  const owned = new Set(sampleVillage.items.map(({ villageItemId }) => villageItemId))
  const sent = new Set(items.map(({ villageItemId }) => villageItemId))
  if (version !== sampleVillage.version) fail(409, 'VILLAGE_VERSION_CONFLICT', '마을이 다른 곳에서 바뀌었어요.')
  if (items.length !== owned.size || sent.size !== owned.size || [...sent].some((id) => !owned.has(id))) {
    fail(400, 'VILLAGE_ITEM_MISMATCH', '가진 아이템과 맞지 않아요.')
  }
  if (placed.some(({ x, y }) => [x, y].some((at) => !Number.isInteger(at) || at < 0 || at >= landSize))) {
    fail(400, 'VILLAGE_OUT_OF_BOUNDS', '땅 밖이에요.')
  }
  if (cells.size !== placed.length) fail(400, 'VILLAGE_POSITION_TAKEN', '한 칸에 둘을 놓을 수 없어요.')
  if (items.some(({ direction }) => ![0, 1, 2, 3].includes(direction))) {
    fail(400, 'VILLAGE_INVALID_DIRECTION', '방향이 잘못됐어요.')
  }

  const changes = new Map(items.map((item) => [item.villageItemId, item]))
  sampleVillage = {
    ...sampleVillage,
    version: version + 1,
    items: sampleVillage.items.map((item) => ({ ...item, ...changes.get(item.villageItemId) })),
  }
  return sampleVillage
}

// GET: 포인트 내역을 최신순으로 한 쪽씩. { content, page, size, totalElements, totalPages }를 돌려준다
// - page: 0부터 센다, size: 한 쪽의 개수
// TODO: API가 나오면 GET /api/users/me/village/point-history 호출로 바꾸고 SAMPLE_HISTORY를 지운다
export async function getPointHistory({ page, size }) {
  await wait()
  return {
    content: SAMPLE_HISTORY.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: SAMPLE_HISTORY.length,
    totalPages: Math.ceil(SAMPLE_HISTORY.length / size),
  }
}
