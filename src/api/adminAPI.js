// 관리자 서버 호출. 백엔드 API가 만들어지기 전까지는 아래 임시 데이터를 돌려준다.
// TODO: ADMIN-001, ADMIN-002 API가 나오면 함수 안을 axiosInstance 호출로 바꾼다

// 임시 데이터. 새로고침하면 처음 값으로 돌아간다.
let companies = [
  {
    companyId: 1,
    companyName: '기업명 G',
    businessNumber: '0000000001',
    email: 'manager@g.example',
    industry: 'IT 서비스',
    introduction: '기업이 인증 신청 때 작성한 소개글이 여기에 보여요.',
    imageUrl: null,
    verificationStatus: 'PENDING',
    requestedAt: '2026-12-15T14:20:00',
    adminId: null,
    processedAt: null,
    reason: null,
  },
  {
    companyId: 2,
    companyName: '기업명 H',
    businessNumber: '0000000002',
    email: 'hr@h.example',
    industry: '핀테크',
    introduction: '결제 서비스를 만드는 팀이에요.',
    imageUrl: null,
    verificationStatus: 'PENDING',
    requestedAt: '2026-12-15T10:05:00',
    adminId: null,
    processedAt: null,
    reason: null,
  },
  {
    companyId: 3,
    companyName: '기업명 A',
    businessNumber: '0000000011',
    email: 'dev@a.example',
    industry: '커머스',
    introduction: '온라인 상점을 운영해요.',
    imageUrl: null,
    verificationStatus: 'APPROVED',
    requestedAt: '2026-12-12T09:00:00',
    adminId: 1,
    processedAt: '2026-12-13T11:00:00',
    reason: null,
  },
]

// 서버처럼 잠깐 기다리게 해서 '불러오는 중' 화면을 확인할 수 있게 함
const wait = () => new Promise((resolve) => setTimeout(resolve, 300))

// 인증 상태가 status인 기업 목록. 최근에 신청한 기업이 앞에 온다
export async function getAdminCompanies(status) {
  await wait()
  return companies
    .filter((company) => company.verificationStatus === status)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
}

// 승인 or 반려. status는 'APPROVED' 또는 'REJECTED'
export async function processAdminCompany({ companyId, status, reason }) {
  await wait()
  const target = companies.find((company) => company.companyId === companyId)

  // 이미 처리된 기업이면 axios 오류와 같은 모양으로 던짐
  if (target?.verificationStatus !== 'PENDING') {
    throw { response: { data: { code: 'ALREADY_PROCESSED', message: '이미 처리된 기업이에요.' } } }
  }

  companies = companies.map((company) =>
    company.companyId === companyId
      ? {
          ...company,
          verificationStatus: status,
          reason: reason || null,
          adminId: 1,
          processedAt: new Date().toISOString(),
        }
      : company,
  )
}

// AI 평가 임시 데이터. 블라인드 규칙에 따라 참여자는 익명 번호만 둔다
let evaluations = [
  {
    evaluationId: 1182,
    problemId: 12,
    anonymousNo: 'A-2741',
    status: 'FAILED',
    retryCount: 2,
    createdAt: '2026-12-15T18:02:00',
  },
  {
    evaluationId: 1179,
    problemId: 12,
    anonymousNo: 'A-1093',
    status: 'FAILED',
    retryCount: 3,
    createdAt: '2026-12-15T18:01:00',
  },
  {
    evaluationId: 1175,
    problemId: 9,
    anonymousNo: 'A-5520',
    status: 'FAILED',
    retryCount: 1,
    createdAt: '2026-12-14T09:40:00',
  },
]

// 실패한 평가 목록. 최근에 등록한 작업이 앞에 온다
export async function getFailedEvaluations() {
  await wait()
  return evaluations
    .filter((evaluation) => evaluation.status === 'FAILED')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// 실패한 평가를 다시 대기열에 넣기
export async function retryEvaluation(evaluationId) {
  await wait()
  const target = evaluations.find((evaluation) => evaluation.evaluationId === evaluationId)

  // 이미 대기 중이면 중복 평가가 되므로 거절
  if (target?.status !== 'FAILED') {
    throw { response: { data: { code: 'NOT_FAILED', message: '실패한 평가만 다시 시도할 수 있어요.' } } }
  }

  evaluations = evaluations.map((evaluation) => {
    evaluation.evaluationId === evaluationId ? { ...evaluation, status: 'PENDING' } : evaluation
  })
}
