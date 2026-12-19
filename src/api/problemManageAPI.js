// 임시: 기업이 출제한 문제 목록 목 데이터. 백엔드 목록 API가 정해지면 아래 getMyProblems를 axios 호출로 바꾼다
// status: OPEN(모집 중) · CLOSED(모집 마감) · DRAFT(임시 저장). reviewed는 마감된 문제의 답안 검토를 끝냈는지
const MY_PROBLEMS_MOCK = [
  {
    problemId: 101,
    title: 'CI/CD 배포 지연 병목 진단',
    status: 'OPEN',
    at: '2026-12-20T18:00:00',
    participantCount: 23,
  },
  {
    problemId: 102,
    title: '실시간 이벤트 파이프라인 백프레셔 설계',
    status: 'CLOSED',
    at: '2026-12-12T18:00:00',
    participantCount: 41,
    reviewed: false,
  },
  {
    problemId: 103,
    title: '대용량 테이블 렌더링 성능 개선',
    status: 'OPEN',
    at: '2026-12-27T18:00:00',
    participantCount: 7,
  },
  {
    problemId: 104,
    title: '정산 배치 이중 실행 방지와 원장 보정 설계',
    status: 'DRAFT',
    at: '2026-12-18T14:32:00',
    participantCount: 0,
  },
  {
    problemId: 105,
    title: '로그 수집 비용 절감 방안',
    status: 'DRAFT',
    at: '2026-12-16T10:05:00',
    participantCount: 0,
  },
  {
    problemId: 106,
    title: '주문 조회 API 응답 지연 원인 분석',
    status: 'CLOSED',
    at: '2026-11-28T18:00:00',
    participantCount: 36,
    reviewed: true,
  },
  {
    problemId: 107,
    title: '결제 대기열 동시성 이슈 해결',
    status: 'OPEN',
    at: '2026-12-24T18:00:00',
    participantCount: 15,
  },
  {
    problemId: 108,
    title: '무한 스크롤 메모리 누수 분석',
    status: 'CLOSED',
    at: '2026-12-05T18:00:00',
    participantCount: 52,
    reviewed: false,
  },
  {
    problemId: 109,
    title: '추천 피드 지연 원인 분석',
    status: 'CLOSED',
    at: '2026-11-20T18:00:00',
    participantCount: 28,
    reviewed: true,
  },
  {
    problemId: 110,
    title: '쿠폰 발급 중복 방지 설계',
    status: 'DRAFT',
    at: '2026-12-17T19:48:00',
    participantCount: 0,
  },
  {
    problemId: 111,
    title: '검색 인덱스 재색인 무중단 전환',
    status: 'OPEN',
    at: '2026-12-30T18:00:00',
    participantCount: 3,
  },
  {
    problemId: 112,
    title: '알림 발송 큐 적체 해소',
    status: 'CLOSED',
    at: '2026-11-10T18:00:00',
    participantCount: 19,
    reviewed: true,
  },
]

// GET: 출제한 문제 목록 불러오기. { items, page, size, totalElements, totalPages }를 돌려준다
export async function getMyProblems({ status, page = 0, size = 9 } = {}) {
  // 서버 응답을 기다리는 것처럼 잠깐 쉰다
  await new Promise((resolve) => setTimeout(resolve, 300))

  const filtered = status ? MY_PROBLEMS_MOCK.filter((p) => p.status === status) : MY_PROBLEMS_MOCK

  return {
    items: filtered.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: filtered.length,
    totalPages: Math.ceil(filtered.length / size),
  }
}
