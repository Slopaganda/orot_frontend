// 화면 확인용 임시 데이터. 응답 모양은 API 명세와 같다
// - totalPoint: 지금까지 받은 포인트, balance: 지금 쓸 수 있는 포인트
// - nextLevelPoint: 다음 레벨이 되는 포인트, pointToNextLevel: 다음 레벨까지 남은 포인트. 가장 높은 레벨이면 둘 다 null
// - landSize: 땅의 한 변 칸 수, items: 내가 가진 건물
const SAMPLE_VILLAGE = {
  version: 0,
  level: 3,
  title: '백엔드 시니어',
  totalPoint: 1840,
  nextLevelPoint: 3000,
  pointToNextLevel: 1160,
  balance: 1840,
  landSize: 10,
  fields: [
    { fieldId: 1, fieldName: '백엔드', point: 840 },
    { fieldId: 2, fieldName: '프론트엔드', point: 420 },
    { fieldId: 3, fieldName: '데이터', point: 200 },
    { fieldId: 4, fieldName: 'AI', point: 250 },
    { fieldId: 5, fieldName: 'DevOps', point: 130 },
    { fieldId: 6, fieldName: '보안', point: 0 },
  ],
  items: [],
}

// GET: 내 마을 불러오기. { version, level, title, totalPoint, nextLevelPoint, pointToNextLevel, balance, landSize, fields, items }를 돌려준다
// TODO: API가 나오면 GET /api/users/me/village 호출로 바꾸고 SAMPLE_VILLAGE를 지운다
export async function getMyVillage() {
  return SAMPLE_VILLAGE
}
