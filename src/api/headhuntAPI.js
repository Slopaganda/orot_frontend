// 백엔드가 만들어지기 전이라 예시 서버로 보낸다. 백엔드가 준비되면 아래 줄을
// import axiosInstance from '../axios/axiosInstance.js' 로 바꾸고 headhuntSample.js를 지운다
import axiosInstance from './headhuntSample.js'

// ---------- 구직자 ----------

// GET: 내 포지션 제안 설정. 성공하면 { isOpen, nickname, visibleCount, hiddenCount, pendingOfferCount }를 돌려준다
export async function getMyHeadhunt() {
  const { data } = await axiosInstance.get('/api/users/me/headhunt')
  return data
}

// PATCH: 포지션 제안 받기 켜기·끄기. 성공하면 바뀐 설정을 돌려준다
export async function updateMyHeadhunt({ isOpen }) {
  const { data } = await axiosInstance.patch('/api/users/me/headhunt', { isOpen })
  return data
}

// GET: 기업에 보여 줄 내 풀이 목록. params는 { solutionType, page, size }
export async function getMyHeadhuntSolutions(params) {
  const { data } = await axiosInstance.get('/api/users/me/headhunt/solutions', { params })
  return data
}

// PUT·DELETE: 풀이 한 건을 숨기거나(hidden이 true) 다시 보이게 한다. 돌려주는 값은 없다
export async function updateSolutionHidden({ solutionType, solutionId, hidden }) {
  const path = `/api/users/me/headhunt/solutions/${solutionType}/${solutionId}/hidden`
  await (hidden ? axiosInstance.put(path) : axiosInstance.delete(path))
}

// GET: 받은 제안 목록. params는 { status, page, size }. 성공하면 상태별 개수(counts)도 함께 온다
export async function getReceivedOffers(params) {
  const { data } = await axiosInstance.get('/api/users/me/headhunt-offers', { params })
  return data
}

// GET: 받은 제안 상세
export async function getReceivedOffer(offerId) {
  const { data } = await axiosInstance.get(`/api/users/me/headhunt-offers/${offerId}`)
  return data
}

// PATCH: 받은 제안에 답하기. status는 ACCEPTED(수락)나 REJECTED(거절). 성공하면 바뀐 제안 상세를 돌려준다
export async function answerOffer({ offerId, status }) {
  const { data } = await axiosInstance.patch(`/api/users/me/headhunt-offers/${offerId}`, { status })
  return data
}

// ---------- 기업 ----------

// GET: 인재 목록. params는 { fieldId, sort, page, size }
export async function getTalents(params) {
  const { data } = await axiosInstance.get('/api/companies/me/talents', { params })
  return data
}

// GET: 추천 인재(최대 3명). fieldId를 빼면 우리 회사가 가장 많이 낸 분야로 추천한다
// 낸 문제가 없으면 fieldId와 fieldName이 null이다
export async function getRecommendedTalents(params) {
  const { data } = await axiosInstance.get('/api/companies/me/talents/recommendations', { params })
  return data
}

// GET: 인재 상세. 통과한 풀이 목록과 우리가 보낸 제안이 함께 온다
export async function getTalent(userId) {
  const { data } = await axiosInstance.get(`/api/companies/me/talents/${userId}`)
  return data
}

// GET: 인재의 풀이 한 건. 문제, 답안, 채점 결과(evaluation). 실무 풀이는 evaluation이 null이다
export async function getTalentSolution({ userId, solutionType, solutionId }) {
  const { data } = await axiosInstance.get(
    `/api/companies/me/talents/${userId}/solutions/${solutionType}/${solutionId}`,
  )
  return data
}

// POST: 제안 보내기. 성공하면 { offerId, status, createdAt, expiresAt }을 돌려준다
export async function sendOffer({ userId, positionName, fieldId, employmentType, location, message }) {
  const { data } = await axiosInstance.post('/api/companies/me/headhunt-offers', {
    userId,
    positionName,
    fieldId,
    employmentType,
    location,
    message,
  })
  return data
}

// GET: 보낸 제안 목록. params는 { status, page, size }
export async function getSentOffers(params) {
  const { data } = await axiosInstance.get('/api/companies/me/headhunt-offers', { params })
  return data
}

// PATCH: 보낸 제안 취소. 답변 대기 중일 때만 된다
export async function cancelOffer(offerId) {
  const { data } = await axiosInstance.patch(`/api/companies/me/headhunt-offers/${offerId}`, { status: 'CANCELED' })
  return data
}
