import axiosInstance from '../axios/axiosInstance.js'

// 개발자 마을 API. 주소와 요청·응답 모양은 백엔드 village 도메인 컨트롤러를 따른다

// 내 마을. 아직 없으면 서버가 빈 마을을 만들어 준다
// - totalPoint: 지금까지 받은 포인트, balance: 지금 쓸 수 있는 포인트
// - title: 칭호. 레벨 0이면 null이다
// - nextLevelPoint: 다음 레벨이 되는 포인트, pointToNextLevel: 다음 레벨까지 남은 포인트. 가장 높은 레벨이면 둘 다 null
// - isPrivate: 비공개 여부. true면 다른 사람이 구경할 수 없다
// - landSize: 땅의 한 변 칸 수, fields: 분야별로 받은 포인트 [{ fieldId, fieldName, point }]
// - items: 내가 가진 아이템 [{ villageItemId, itemId, name, tab, modelName, x, y, direction }]
//   x·y는 놓인 칸(왼쪽 위가 0, 0)이고 보관함에 있으면 둘 다 null, direction은 90도씩 돌린 횟수(0~3)
export async function getMyVillage() {
  const { data } = await axiosInstance.get('/api/users/me/village')
  return data
}

// 상점의 탭과 아이템 목록. { tabs: [{ tab, tabName, items: [{ itemId, name, description, price, modelName }] }] }
export async function getShopItems() {
  const { data } = await axiosInstance.get('/api/items')
  return data
}

// 아이템을 사서 (x, y) 칸에 놓는다. 바뀐 마을을 돌려준다
// - version: 불러올 때 받은 마을 버전. 그사이 다른 곳에서 바꿨으면 409로 실패한다
export async function buyVillageItem({ version, itemId, x, y }) {
  const { data } = await axiosInstance.post('/api/users/me/village/items', { version, itemId, x, y })
  return data
}

// 꾸민 마을을 한 번에 저장한다. 바뀐 마을을 돌려준다
// - items: 내 아이템 전부의 [{ villageItemId, x, y, direction }]. 보관함에 넣은 아이템은 x, y가 null이다
export async function saveVillageItems({ version, items }) {
  const { data } = await axiosInstance.put('/api/users/me/village/items', { version, items })
  return data
}

// 포인트 내역을 최신순으로 한 쪽씩. params: { page(0부터), size }
// - content의 type: EARN(받음) 또는 SPEND(씀). 받았으면 문제 정보가, 썼으면 아이템 정보가 채워진다
export async function getPointHistory(params) {
  const { data } = await axiosInstance.get('/api/users/me/village/point-history', { params })
  return data
}

// 내 마을을 비공개로 하거나 다시 공개한다. 바뀐 마을을 돌려준다
export async function changeVillagePrivacy(isPrivate) {
  const { data } = await axiosInstance.patch('/api/users/me/village/privacy', { isPrivate })
  return data
}

// 닉네임으로 다른 사람의 마을을 구경한다. { nickname, level, title, landSize, fields, items }
// - 포인트와 보관함은 오지 않는다. 없는 닉네임이나 비공개 마을이면 실패한다
export async function visitVillage(nickname) {
  const { data } = await axiosInstance.get('/api/users/villages', { params: { nickname } })
  return toVisitVillage(data)
}

// 무작위로 다른 사람의 마을을 구경한다. current: 지금 구경 중인 마을의 닉네임. 갈 곳이 더 있으면 이 마을은 빼고 고른다
export async function visitRandomVillage(current) {
  const { data } = await axiosInstance.get('/api/users/villages/random', { params: { current } })
  return toVisitVillage(data)
}

// 구경하는 마을은 포인트를 받은 분야의 이름만 온다. 주민이 나오도록 내 마을의 분야 목록과 같은 모양으로 바꾼다
function toVisitVillage({ fieldNames, ...village }) {
  return { ...village, fields: fieldNames.map((fieldName) => ({ fieldName, point: 1 })) }
}
