// 포지션 제안의 예시 서버. 백엔드가 만들어지면 이 파일을 지운다 (바꾸는 방법은 headhuntAPI.js 맨 위)
// axiosInstance처럼 get·post·put·patch·delete로 부르고, API 명세와 같은 모양으로 답한다
// 구직자 화면과 기업 화면이 같은 값을 봐야 해서, 바뀐 값은 브라우저(localStorage)에 둔다
import { PRACTICE_FIELDS } from '../constants/practice.js'
import { pad, toDateString } from '../utils/date.js'

const STORAGE_KEY = 'orot-headhunt-sample'

// 이 값이 있으면 아직 문제를 내지 않은 기업으로 본다 (추천 분야를 고르는 화면 확인용)
const NEW_COMPANY_KEY = 'orot-headhunt-sample-new-company'

// 예시에서 로그인한 구직자와 기업
const MY_USER_ID = 1
const MY_COMPANY = '다온페이'

// 제안에 답할 수 있는 날 수
const ANSWER_DAYS = 7

// 연습 문제와 그 답안. items는 [평가 항목, 받은 점수, 배점, 이유]
const PRACTICES = {
  1: {
    title: '주문 서비스 재고 차감 지연과 오류율 급증 점검',
    fieldNames: ['백엔드'],
    difficulty: 'INTERMEDIATE',
    passScore: 65,
    summary: '조회와 갱신 사이에 다른 요청이 끼어드는 점을 원인으로 짚고, 설정 파일과 메일의 수치가 다른 것도 찾아냈어요. 장기 과제의 우선순위와 예상 소요 시간은 일부만 적었어요.',
    situation: '온라인 생활용품 유통사의 주문·재고 관리 서비스를 운영합니다. 최근 프로모션이 반복되며 피크 시간대 트래픽이 크게 늘었고, 주문 단계에서 \'재고 부족\' 오류가 발생하고 있습니다. 메일과 로그, 모니터링 요약, 배포 설정 파일을 검토해 원인을 정리하고 오늘 취할 조치와 우선순위를 정한 보고서를 작성해야 합니다.\n\n자료: 운영팀 메일, 애플리케이션 로그, 시간대별 모니터링 표, 배포 설정 파일',
    requirement: '보고서에는 (1) 확인된 문제와 원인, (2) 즉시 조치와 장기 개선 과제의 구분, (3) 각 과제의 우선순위와 근거, (4) 조치 후 검증 방법과 예상 소요 시간을 포함해야 합니다. 자료 속 수치를 하나 이상 인용하고, 자료끼리 수치가 맞지 않는 부분이 있으면 함께 적어 주세요.',
    content: '1. 확인된 문제와 원인\n20시대 평균 응답 시간은 1,240ms, 5xx 비율은 3.1%로 19시대(640ms, 0.7%)보다 크게 나빠졌습니다. 재고 차감은 수량을 조회한 뒤 그 값으로 갱신하는 방식인데 락이 없습니다. 초당 320건이 몰리면 조회와 갱신 사이에 다른 트랜잭션이 끼어들어 수량이 어긋나고 대기가 길어집니다.\n\n2. 자료끼리 다른 수치\n메일에는 커넥션 풀이 50개라고 적혀 있지만 실제 설정 파일의 최대 개수는 20개입니다. 적용 중인 값은 설정 파일의 20개로 보고 판단했습니다.\n\n3. 오늘 할 조치\n재고 차감을 조건이 붙은 한 번의 UPDATE로 바꿔 조회와 갱신 사이의 틈을 없앱니다. 배포 전까지는 같은 상품에 몰리는 요청 수를 제한합니다.\n\n4. 나중에 고칠 구조\n재고 차감을 별도 대기열로 분리하고, 커넥션 풀 크기는 부하 시험 결과를 보고 다시 정합니다.\n\n5. 확인 방법\n조치 전후의 20시대 평균 응답 시간과 5xx 비율, 재고 불일치 건수를 비교합니다.',
    items: [
      ['설정 파일에 적힌 커넥션 풀 최대 개수', 20, 20, '설정 파일의 20개를 정확히 찾았고, 메일의 50개와 다르다는 점도 적었어요.'],
      ['메일이 언급한 피크 시간대 초당 주문 요청 수', 15, 15, '초당 320건을 정확히 인용했어요.'],
      ['재고 차감 로직의 동시성 제어 부재를 원인으로 지목했는가', 20, 20, '조회 후 갱신 방식의 틈과 요청이 몰릴 때 생기는 문제를 모두 설명했어요.'],
      ['즉시 조치와 장기 개선 과제를 구분해 제시했는가', 7, 15, '오늘 할 조치와 나중에 고칠 구조를 나눴지만 우선순위는 적지 않았어요.'],
      ['자료의 수치를 하나 이상 인용해 근거를 제시했는가', 15, 15, '응답 시간과 5xx 비율을 자료와 같은 값으로 인용했어요.'],
      ['조치 후 검증 방법과 예상 소요 시간을 기재했는가', 8, 15, '비교할 지표는 적었지만 예상 소요 시간이 없어요.'],
    ],
  },
  2: {
    title: '주문 조회 응답 지연과 타임아웃 설정 검토',
    fieldNames: ['백엔드'],
    difficulty: 'BEGINNER',
    passScore: 60,
    summary: '느려진 구간과 타임아웃 설정의 관계를 정확히 설명했고, 필요한 조치와 확인 방법을 빠짐없이 적었어요.',
    situation: '주문 조회 화면이 자주 멈춘다는 문의가 들어왔습니다. 로그와 설정값을 보고 원인을 찾아 정리해 주세요.',
    requirement: '(1) 느려진 구간, (2) 현재 타임아웃 설정의 문제, (3) 바꿀 값과 이유, (4) 확인 방법을 적어 주세요.',
    content: '느려진 구간은 주문 서버가 배송 서버의 응답을 기다리는 곳입니다. 배송 서버 응답은 최대 4.8초인데 주문 서버의 타임아웃은 30초라서, 배송 서버가 멈추면 주문 조회도 30초 동안 함께 멈춥니다.\n\n타임아웃을 5초로 줄이고, 시간이 넘으면 배송 상태만 \'확인 중\'으로 보여 주는 것이 좋습니다. 주문 내용은 배송 서버 없이도 보여 줄 수 있기 때문입니다.\n\n바꾼 뒤에는 배송 서버를 일부러 늦춘 상태에서 주문 조회가 5초 안에 끝나는지 확인합니다.',
    items: [
      ['응답이 가장 오래 걸린 구간', 25, 25, '배송 서버 호출 구간을 정확히 찾았어요.'],
      ['현재 설정된 타임아웃 값', 25, 25, '30초를 정확히 인용했어요.'],
      ['타임아웃을 줄여야 하는 이유를 설명했는가', 25, 25, '배송 서버가 멈추면 주문 조회도 함께 멈춘다는 점을 설명했어요.'],
      ['바꾼 뒤 확인하는 방법을 적었는가', 25, 25, '응답을 일부러 늦춰 확인하는 방법을 적었어요.'],
    ],
  },
  3: {
    title: '스테이징 배포 시간 증가와 실패 원인 분석 보고',
    fieldNames: ['DevOps'],
    difficulty: 'INTERMEDIATE',
    passScore: 65,
    summary: '배포가 길어진 단계와 실패 원인을 자료로 설명했어요. 재발 방지와 되돌리는 방법은 조금 더 구체적이면 좋아요.',
    situation: '스테이징 배포가 평소보다 오래 걸리고 가끔 실패합니다. 배포 기록과 빌드 로그를 보고 보고서를 작성해 주세요.',
    requirement: '(1) 길어진 단계, (2) 실패 원인, (3) 바로 할 조치, (4) 재발 방지, (5) 문제가 생겼을 때 되돌리는 방법을 포함해 주세요.',
    content: '배포 시간은 평균 8분에서 21분으로 늘었고, 늘어난 13분 중 11분이 의존성 설치 단계입니다. 캐시 키에 빌드 번호가 들어가면서 매번 캐시를 새로 만들고 있습니다.\n\n실패는 설치 중 외부 저장소 응답이 끊길 때 생겼습니다. 캐시가 정상이라면 외부 저장소를 부를 일이 거의 없으므로 두 문제의 원인은 같습니다.\n\n먼저 캐시 키를 의존성 잠금 파일 기준으로 바꿉니다. 이후 배포 시간이 15분을 넘으면 알림을 보내고, 문제가 생기면 이전 버전 이미지로 되돌립니다.',
    items: [
      ['배포 시간이 가장 많이 늘어난 단계', 20, 20, '의존성 설치 단계를 정확히 찾았어요.'],
      ['늘어난 배포 시간', 20, 20, '8분에서 21분으로 늘어난 값을 정확히 인용했어요.'],
      ['실패 원인을 자료로 설명했는가', 20, 20, '캐시와 외부 저장소의 관계를 근거와 함께 설명했어요.'],
      ['재발 방지 방법을 제시했는가', 10, 20, '알림 기준은 적었지만 누가 확인하는지가 없어요.'],
      ['되돌리는 방법을 적었는가', 10, 20, '이전 이미지로 되돌린다고 했지만 순서가 없어요.'],
    ],
  },
  4: {
    title: '예약 알림 문자 발송 시각 오류 점검',
    fieldNames: ['백엔드'],
    difficulty: 'BEGINNER',
    passScore: 60,
    summary: '시간대 차이로 문자가 9시간 늦게 나간 점을 정확히 찾았고, 고칠 곳과 이미 예약된 문자까지 챙겼어요.',
    situation: '오전 10시에 보내기로 한 예약 알림 문자가 저녁에 발송됐습니다. 발송 기록과 서버 설정을 보고 원인과 조치를 정리해 주세요.',
    requirement: '(1) 원인, (2) 영향을 받은 문자, (3) 고칠 곳, (4) 이미 예약된 문자 처리, (5) 확인 방법을 적어 주세요.',
    content: '예약 시각은 한국 시간으로 저장됐는데 발송 서버는 세계 표준시로 읽고 있습니다. 그래서 오전 10시 문자가 9시간 뒤인 저녁 7시에 나갔습니다.\n\n서버를 옮긴 12월 14일 이후의 예약 문자가 모두 영향을 받았습니다. 시각을 저장할 때 시간대를 함께 저장하고, 발송 서버도 같은 기준으로 읽게 고칩니다.\n\n아직 나가지 않은 예약 문자는 발송을 잠시 멈추고 시각을 고친 뒤 다시 켭니다. 고친 뒤에는 5분 뒤로 예약한 시험 문자가 제때 오는지 확인합니다.',
    items: [
      ['예약 시각과 실제 발송 시각의 차이', 20, 20, '9시간 차이를 정확히 찾았어요.'],
      ['문제가 시작된 날짜', 20, 20, '서버를 옮긴 12월 14일을 정확히 찾았어요.'],
      ['시간대 차이를 원인으로 설명했는가', 20, 20, '저장과 발송의 기준이 다르다는 점을 설명했어요.'],
      ['이미 예약된 문자의 처리 방법을 적었는가', 20, 20, '발송을 멈추고 고치는 순서를 적었어요.'],
      ['고친 뒤 확인하는 방법을 적었는가', 10, 20, '시험 문자는 적었지만 자정 전후의 예약은 확인하지 않았어요.'],
    ],
  },
  5: {
    title: '배송비 무료 기준 적용 오류 확인',
    fieldNames: ['백엔드'],
    difficulty: 'BEGINNER',
    passScore: 60,
    summary: '기준 금액을 비교하는 조건이 잘못된 점을 찾고, 고친 뒤 확인할 금액까지 적었어요.',
    situation: '50,000원 이상이면 배송비가 무료인데, 정확히 50,000원을 주문한 고객에게 배송비가 붙었습니다.',
    requirement: '원인과 고칠 곳, 확인할 금액을 적어 주세요.',
    content: '금액이 기준보다 클 때만 무료로 처리하고 있어 정확히 50,000원이 빠졌습니다. 기준과 같을 때도 무료가 되도록 비교 조건을 고칩니다.\n\n49,999원, 50,000원, 50,001원으로 각각 주문해 배송비를 확인합니다.',
    items: [
      ['잘못된 비교 조건을 찾았는가', 50, 50, '기준과 같은 금액이 빠진다는 점을 찾았어요.'],
      ['확인할 금액을 적었는가', 50, 50, '기준 앞뒤의 금액을 모두 적었어요.'],
    ],
  },
  6: {
    title: '검색창에서 요청이 너무 많이 나가는 문제',
    fieldNames: ['프론트엔드'],
    difficulty: 'INTERMEDIATE',
    passScore: 65,
    summary: '요청이 많은 이유와 이전 결과가 덮는 이유를 나눠 설명했어요.',
    situation: '검색어 8글자를 입력하는 동안 검색 요청이 8번 나갑니다. 가끔 이전 검색어의 결과가 늦게 와서 화면을 덮습니다.',
    requirement: '두 문제의 원인을 나눠 설명하고, 각각 어떻게 고칠지 적어 주세요.',
    content: '글자를 입력할 때마다 요청해서 8번 나갑니다. 응답이 온 순서대로 화면을 바꿔서 이전 결과가 덮습니다.\n\n입력이 300ms 동안 멈추면 한 번만 요청하고, 새로 요청할 때 이전 요청을 취소합니다.',
    items: [
      ['요청이 많은 이유를 설명했는가', 50, 50, '글자마다 요청한다는 점을 찾았어요.'],
      ['이전 결과가 덮는 문제를 막았는가', 37, 50, '이전 요청을 취소한다고 했지만 확인 방법이 없어요.'],
    ],
  },
  7: {
    title: '가입자는 늘었는데 구매가 줄어든 이유',
    fieldNames: ['데이터'],
    difficulty: 'INTERMEDIATE',
    passScore: 65,
    summary: '두 달의 전환율을 정확히 비교하고, 더 볼 자료를 정했어요.',
    situation: '이번 달 가입자는 1,000명에서 2,000명으로 늘었고, 첫 구매를 한 사람은 100명에서 80명으로 줄었습니다.',
    requirement: '구매 전환율의 변화를 계산하고, 더 확인할 자료를 정해 주세요.',
    content: '전환율은 10%에서 4%로 떨어졌습니다. 가입 이벤트로 들어온 사람이 많아 가입자만 늘었을 수 있습니다.\n\n유입 경로별로 가입자와 첫 구매 수를 나눠 봅니다.',
    items: [
      ['전환율을 계산했는가', 50, 50, '10%와 4%를 정확히 계산했어요.'],
      ['더 볼 자료를 정했는가', 41, 50, '유입 경로를 골랐지만 기간을 정하지 않았어요.'],
    ],
  },
  8: {
    title: '챗봇이 없는 규정을 답하는 문제',
    fieldNames: ['AI'],
    difficulty: 'INTERMEDIATE',
    passScore: 65,
    summary: '검색 실패가 가장 큰 원인이라는 점을 숫자로 설명했어요.',
    situation: '사내 규정 챗봇의 답 100개 중 12개가 문서에 없는 내용이었습니다. 12개 중 9개는 관련 문서를 찾지 못한 질문이었습니다.',
    requirement: '가장 먼저 고칠 곳을 정하고, 고친 뒤 무엇으로 확인할지 적어 주세요.',
    content: '틀린 답 12개 중 9개가 문서를 못 찾은 질문이라 검색부터 고칩니다. 찾은 문서가 없으면 찾지 못했다고 안내합니다.\n\n같은 질문 100개로 다시 재서 비교합니다.',
    items: [
      ['먼저 고칠 곳을 숫자로 정했는가', 50, 50, '12개 중 9개를 근거로 들었어요.'],
      ['확인 방법을 적었는가', 38, 50, '같은 질문으로 비교하지만 목표 값이 없어요.'],
    ],
  },
  9: {
    title: '갑자기 늘어난 로그인 시도 대응',
    fieldNames: ['보안'],
    difficulty: 'BEGINNER',
    passScore: 60,
    summary: '공격이라고 본 근거와 지금 할 일을 알맞게 적었어요.',
    situation: '10분 동안 로그인 실패가 6,000번 있었고, 모두 IP 3개에서 나왔습니다. 평소에는 10분에 20번쯤 실패합니다.',
    requirement: '무슨 일인지 추측하고, 지금 할 일과 앞으로 할 일을 적어 주세요.',
    content: 'IP 하나가 평균 2,000번씩 시도했으니 비밀번호를 자동으로 넣어 보는 공격 같습니다.\n\n세 IP를 막고, 그 IP로 로그인에 성공한 계정이 있는지 찾습니다. 앞으로는 5번 실패하면 잠시 기다리게 합니다.',
    items: [
      ['상황을 근거로 추측했는가', 50, 50, 'IP마다 시도한 횟수를 근거로 들었어요.'],
      ['지금과 앞으로 할 일을 나눴는가', 33, 50, '할 일을 나눴지만 이용자에게 알리는 방법이 없어요.'],
    ],
  },
}

// 공개 실무 문제와 그 답안. open이 true면 아직 마감되지 않아 기업에 보이지 않는다
const SUBMISSIONS = {
  1: {
    title: '실시간 이벤트 파이프라인 백프레셔 설계',
    fieldNames: ['데이터', '백엔드'],
    companyName: '푸른로지스',
    situation: '배송 이벤트를 실시간으로 모아 집계하는 파이프라인을 운영합니다. 주문이 몰리는 시간에는 들어오는 속도를 처리 속도가 따라가지 못해 집계가 늦어집니다.',
    requirement: '(1) 수신 속도와 처리 속도의 차이를 어디서, 어떻게 감지할지 설명해 주세요.\n(2) 처리가 밀릴 때 상류에 속도를 늦추라고 알리는 방법을 제시해 주세요.\n(3) 이벤트가 유실되거나 중복될 때의 처리 방침을 적어 주세요.',
    content: '1. 밀림을 어디서 감지할 것인가\n현재 구조에서는 수집 게이트웨이, 카프카, 집계 워커 순으로 이벤트가 흐릅니다. 처리가 밀리는 지점은 집계 워커이므로 감지도 워커가 읽는 쪽에서 해야 한다고 봤습니다. 파티션별 컨슈머 lag를 10초 단위로 수집해, 3회 연속 임계치를 넘으면 밀림으로 판단합니다.\n\n2. 상류에 속도를 늦추라고 알리는 방법\nlag가 임계치를 넘으면 수집 게이트웨이의 토큰 버킷 한도를 단계적으로 낮춥니다. 한 번에 크게 낮추면 정상 트래픽까지 막히므로 10%씩 내리고, lag가 임계치의 절반 아래로 내려오면 같은 폭으로 되돌립니다. 버퍼를 늘리는 것은 조절이 반영되기 전까지 버티는 임시 조치로만 씁니다.\n\n3. 유실과 중복 처리\n처리 완료 후에만 오프셋을 커밋하고, 이벤트 ID를 멱등 키로 써서 중복을 걸러냅니다. 밀림이 심할 때는 통계용처럼 우선순위가 낮은 이벤트만 별도 토픽으로 돌려 나중에 처리하고, 배송 상태 이벤트는 순서를 유지합니다.\n\n4. 확인 방법\n조절 전후의 lag 최댓값과 회복까지 걸린 시간을 비교하고, 게이트웨이에서 거절된 요청 수를 함께 봅니다.',
  },
  2: {
    title: '정산 배치 중단 후 재시작 방안',
    fieldNames: ['백엔드'],
    companyName: '누리커머스',
    situation: '매일 새벽 판매자 정산을 계산하는 배치가 중간에 멈추면 처음부터 다시 돌려야 합니다. 다시 돌리는 동안 같은 판매자에게 정산이 두 번 만들어진 적도 있습니다.',
    requirement: '(1) 멈춘 곳부터 다시 시작하는 방법, (2) 정산이 두 번 만들어지지 않게 하는 방법, (3) 운영자가 상태를 확인하는 방법을 적어 주세요.',
    content: '판매자를 1,000명씩 묶어 처리하고, 묶음 하나가 끝날 때마다 마지막 판매자 번호를 저장합니다. 배치가 멈추면 저장된 번호 다음부터 이어서 시작합니다.\n\n정산 표에는 판매자 번호와 정산일을 묶어 하나만 들어가도록 제한을 둡니다. 묶음 중간에 멈춰 같은 판매자를 다시 계산해도 새로 만들지 않고 기존 정산을 고칩니다.\n\n운영자 화면에는 전체 판매자 수, 끝난 수, 마지막으로 저장된 시각을 보여 줍니다. 10분 동안 진행이 없으면 알림을 보내고, 다시 시작 버튼은 한 번만 눌리게 합니다.',
  },
  3: {
    title: '선착순 쿠폰 중복 발급 방지 방안',
    fieldNames: ['백엔드'],
    companyName: '모두상점',
    situation: '정오에 쿠폰 1,000장을 선착순으로 나눠 줍니다. 한 사람이 두 장을 받는 일이 있었습니다.',
    requirement: '한 사람이 한 장만 받게 하는 방법을 적어 주세요.',
    content: '회원 번호와 쿠폰 번호를 묶어 하나만 저장되게 합니다. 이미 받은 사람에게는 받은 쿠폰을 보여 줍니다.',
    open: true,
  },
  4: {
    title: '상품 목록 첫 화면을 빠르게 만드는 방안',
    fieldNames: ['프론트엔드'],
    companyName: '예시마켓',
    situation: '상품 목록의 첫 화면이 뜨는 데 4초가 걸립니다. 처음에 받는 이미지가 60장, 모두 18MB입니다.',
    requirement: '무엇부터 줄일지 정하고 이유와 예상 효과를 적어 주세요.',
    content: '처음 보이는 상품은 8개인데 이미지를 60장 받고 있습니다. 보이는 것만 먼저 받고, 카드 크기에 맞는 작은 이미지를 씁니다.',
  },
}

// 인재. practices와 submissions는 [문제 번호, 며칠 전에 냈는지]
const TALENTS = [
  {
    userId: 1,
    nickname: '밤샘커피',
    email: 'orot-user@example.com',
    practices: [[1, 2], [2, 4], [3, 5], [4, 6], [5, 6]],
    submissions: [[3, 3], [1, 13], [2, 15]],
  },
  { userId: 2, nickname: '로그읽는곰', email: 'logbear@example.com', practices: [[1, 2], [4, 3], [5, 7], [7, 9]], submissions: [[2, 12]] },
  { userId: 3, nickname: '픽셀수집가', email: 'pixel@example.com', practices: [[6, 3]], submissions: [[4, 11]] },
  { userId: 4, nickname: '쿼리요정', email: 'query@example.com', practices: [[7, 3], [8, 5]], submissions: [[1, 14]] },
  { userId: 5, nickname: '배포하는펭귄', email: 'penguin@example.com', practices: [[3, 4], [9, 8]], submissions: [] },
  { userId: 6, nickname: '느린거북이', email: 'turtle@example.com', practices: [[1, 5], [2, 6], [5, 9]], submissions: [] },
  { userId: 7, nickname: '모델깎는토끼', email: 'rabbit@example.com', practices: [[8, 6], [7, 10]], submissions: [] },
  { userId: 8, nickname: '초록버튼', email: 'green@example.com', practices: [[6, 6], [4, 8]], submissions: [] },
  { userId: 9, nickname: '자물쇠장수', email: 'lock@example.com', practices: [[9, 7]], submissions: [] },
  { userId: 10, nickname: '새싹서버', email: 'sprout@example.com', practices: [[5, 9]], submissions: [[2, 16]] },
  { userId: 11, nickname: '새벽배포', email: 'dawn@example.com', practices: [], submissions: [[1, 17]] },
]

// 처음에 있는 제안: [구직자, 기업, 포지션, 분야, 고용 형태, 근무지, 상태, 며칠 전에 보냈는지]
const FIRST_OFFERS = [
  [1, MY_COMPANY, '백엔드 개발자', '백엔드', 'FULL_TIME', '서울 성동구', 'PENDING', 1],
  [2, MY_COMPANY, '백엔드 개발자', '백엔드', 'FULL_TIME', '서울 성동구', 'ACCEPTED', 2],
  [5, MY_COMPANY, '인프라 엔지니어', 'DevOps', 'FREELANCE', '원격 근무', 'PENDING', 3],
  [1, '한결모빌리티', '플랫폼 엔지니어', 'DevOps', 'FULL_TIME', '경기 성남시', 'ACCEPTED', 3],
  [1, '서른테크', '데이터 파이프라인 개발자', '데이터', 'CONTRACT', '서울 강남구', 'REJECTED', 4],
  [4, MY_COMPANY, '데이터 엔지니어', '데이터', 'FULL_TIME', '서울 성동구', 'REJECTED', 5],
  [1, '늘봄헬스', '서버 개발자', '백엔드', 'FULL_TIME', '서울 마포구', 'CANCELED', 6],
  [7, MY_COMPANY, 'AI 엔지니어', 'AI', 'INTERN', '서울 성동구', 'CANCELED', 6],
  [1, MY_COMPANY, '결제 서버 개발자', '백엔드', 'CONTRACT', '서울 성동구', 'PENDING', 14],
]

const FIRST_MESSAGE =
  '안녕하세요. 통과한 풀이에서 원인을 찾고, 오늘 할 조치와 나중에 고칠 구조를 나눠 적어 주신 점을 인상 깊게 봤습니다.\n\n저희 팀도 비슷한 문제를 풀고 있어서 함께할 분을 찾고 있어요. 관심이 있으시면 수락해 주세요. 이메일로 자세한 업무와 일정을 안내드리겠습니다.'

// 서버가 주는 '2026-12-15T10:10:00' 모양의 시각. days만큼 지난 날로 만든다
function daysAgo(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return `${toDateString(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const fieldNameOf = (fieldId) => PRACTICE_FIELDS.find(({ id }) => id === Number(fieldId))?.name

// 처음 값. 포지션 제안 받기는 꺼져 있고, 풀이 하나는 숨겨져 있다
const createState = () => ({
  isOpen: false,
  hidden: ['PRACTICE/105'],
  offers: FIRST_OFFERS.map(
    ([userId, companyName, positionName, fieldName, employmentType, location, status, days], index) => ({
      offerId: index + 1,
      userId,
      companyName,
      positionName,
      fieldName,
      employmentType,
      location,
      message: FIRST_MESSAGE,
      status,
      createdAt: daysAgo(days),
      expiresAt: daysAgo(days - ANSWER_DAYS),
      respondedAt: ['ACCEPTED', 'REJECTED'].includes(status) ? daysAgo(days - 1) : null,
    }),
  ),
})

// 저장해 둔 값을 읽는다. 답변 기한이 지난 제안은 만료로 바꿔서 준다
function readState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  const state = saved ? JSON.parse(saved) : createState()
  state.offers.forEach((offer) => {
    if (offer.status === 'PENDING' && new Date(offer.expiresAt) <= new Date()) offer.status = 'EXPIRED'
  })
  return state
}

const writeState = (state) => localStorage.setItem(STORAGE_KEY, JSON.stringify(state))

// 서버의 실패 응답과 같은 모양의 오류
const fail = (status, code) => Object.assign(new Error(code), { response: { status, data: { code } } })

// 목록을 한 쪽만 잘라 준다
const paginate = (items, { page = 0, size = 10 }) => ({
  items: items.slice(page * size, (page + 1) * size),
  page,
  size,
  totalElements: items.length,
  totalPages: Math.ceil(items.length / size),
})

// 한 사람의 풀이 전부. 문제 정보에 숨김 여부(hidden)와 기업에 보이는지(visible)를 붙인다
function solutionsOf({ userId, practices, submissions }, state) {
  const toSolution = (solutionType, problems) => ([problemId, days]) => {
    const problem = problems[problemId]
    const solutionId = userId * 100 + problemId
    const hidden = userId === MY_USER_ID && state.hidden.includes(`${solutionType}/${solutionId}`)
    return {
      solutionType,
      solutionId,
      problem,
      title: problem.title,
      fieldNames: problem.fieldNames,
      difficulty: problem.difficulty ?? null,
      companyName: problem.companyName ?? null,
      totalScore: problem.items?.reduce((sum, [, score]) => sum + score, 0) ?? null,
      submittedAt: daysAgo(days),
      hidden,
      visible: !hidden && !problem.open,
    }
  }
  return [
    ...practices.map(toSolution('PRACTICE', PRACTICES)),
    ...submissions.map(toSolution('SUBMISSION', SUBMISSIONS)),
  ]
}

// 풀이 목록에서 통과 수와 평균 점수를 센다
function summarize(solutions) {
  const scores = solutions.filter((item) => item.solutionType === 'PRACTICE').map((item) => item.totalScore)
  return {
    practiceCount: scores.length,
    averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
    submissionCount: solutions.length - scores.length,
  }
}

// 기업이 볼 수 있는 인재. 분야를 고르면 그 분야의 풀이만 센다
function findTalents(state, fieldName) {
  return TALENTS.filter(({ userId }) => userId !== MY_USER_ID || state.isOpen)
    .map((talent) => {
      const solutions = solutionsOf(talent, state).filter(
        (item) => item.visible && (!fieldName || item.fieldNames.includes(fieldName)),
      )
      return {
        userId: talent.userId,
        nickname: talent.nickname,
        fieldNames: [...new Set(solutions.flatMap((item) => item.fieldNames))],
        ...summarize(solutions),
        lastPassedAt: solutions.map((item) => item.submittedAt).sort().at(-1),
        offerStatus: sentOffers(state).find((offer) => offer.userId === talent.userId)?.status ?? null,
        solutions,
      }
    })
    .filter(({ solutions }) => solutions.length > 0)
}

// 우리 회사가 보낸 제안. 최근에 보낸 것부터
const sentOffers = (state) =>
  state.offers
    .filter(({ companyName }) => companyName === MY_COMPANY)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

// 내가 받은 제안. 최근에 받은 것부터
const receivedOffers = (state) =>
  state.offers.filter(({ userId }) => userId === MY_USER_ID).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

// 수락한 제안에만 이메일을 붙인다
function withEmail(offer) {
  const { nickname, email } = TALENTS.find(({ userId }) => userId === offer.userId)
  return { ...offer, nickname, email: offer.status === 'ACCEPTED' ? email : null }
}

function getSetting(state) {
  const solutions = solutionsOf(TALENTS[0], state)
  return {
    isOpen: state.isOpen,
    nickname: TALENTS[0].nickname,
    visibleCount: solutions.filter((item) => item.visible).length,
    hiddenCount: solutions.filter((item) => item.hidden).length,
    pendingOfferCount: receivedOffers(state).filter(({ status }) => status === 'PENDING').length,
  }
}

function getTalentOrFail(state, userId) {
  const talent = findTalents(state).find((item) => item.userId === Number(userId))
  if (!talent) throw fail(404, 'TALENT_NOT_FOUND')
  return talent
}

// 제안의 상태를 바꾼다. 답변 대기 중일 때만 된다
function changeOffer(state, offers, offerId, status) {
  const offer = offers.find((item) => item.offerId === Number(offerId))
  if (!offer) throw fail(404, 'HEADHUNT_OFFER_NOT_FOUND')
  if (offer.status === 'EXPIRED') throw fail(409, 'HEADHUNT_OFFER_EXPIRED')
  if (offer.status !== 'PENDING') throw fail(409, 'ALREADY_PROCESSED')
  offer.status = status
  if (status !== 'CANCELED') offer.respondedAt = daysAgo(0)
  writeState(state)
  return withEmail(offer)
}

// 인재 목록의 정렬 기준. 큰 값이 먼저 온다
const SORT_VALUE = {
  RECENT: ({ lastPassedAt }) => new Date(lastPassedAt).getTime(),
  PRACTICE_COUNT: ({ practiceCount }) => practiceCount,
  SUBMISSION_COUNT: ({ submissionCount }) => submissionCount,
  AVERAGE_SCORE: ({ averageScore }) => averageScore ?? 0,
}

// 주소별 답. [방식, 주소 모양, 답을 만드는 함수] 순서이고, 주소의 괄호 값이 함수의 마지막 값들로 들어간다
const ROUTES = [
  // 구직자
  ['get', /^\/api\/users\/me\/headhunt$/, (state) => getSetting(state)],
  [
    'patch',
    /^\/api\/users\/me\/headhunt$/,
    (state, { isOpen }) => {
      state.isOpen = isOpen
      writeState(state)
      return getSetting(state)
    },
  ],
  [
    'get',
    /^\/api\/users\/me\/headhunt\/solutions$/,
    (state, params) =>
      paginate(
        solutionsOf(TALENTS[0], state).filter(
          ({ solutionType }) => !params.solutionType || solutionType === params.solutionType,
        ),
        params,
      ),
  ],
  [
    'put',
    /^\/api\/users\/me\/headhunt\/solutions\/(\w+)\/(\d+)\/hidden$/,
    (state, _, type, id) => {
      state.hidden = [...new Set([...state.hidden, `${type}/${id}`])]
      writeState(state)
    },
  ],
  [
    'delete',
    /^\/api\/users\/me\/headhunt\/solutions\/(\w+)\/(\d+)\/hidden$/,
    (state, _, type, id) => {
      state.hidden = state.hidden.filter((key) => key !== `${type}/${id}`)
      writeState(state)
    },
  ],
  [
    'get',
    /^\/api\/users\/me\/headhunt-offers$/,
    (state, params) => {
      const offers = receivedOffers(state)
      const count = (status) => offers.filter((offer) => offer.status === status).length
      return {
        counts: {
          all: offers.length,
          pending: count('PENDING'),
          accepted: count('ACCEPTED'),
          rejected: count('REJECTED'),
          canceled: count('CANCELED'),
          expired: count('EXPIRED'),
        },
        ...paginate(offers.filter(({ status }) => !params.status || status === params.status).map(withEmail), params),
      }
    },
  ],
  [
    'get',
    /^\/api\/users\/me\/headhunt-offers\/(\d+)$/,
    (state, _, offerId) => {
      const offer = receivedOffers(state).find((item) => item.offerId === Number(offerId))
      if (!offer) throw fail(404, 'HEADHUNT_OFFER_NOT_FOUND')
      return withEmail(offer)
    },
  ],
  [
    'patch',
    /^\/api\/users\/me\/headhunt-offers\/(\d+)$/,
    (state, { status }, offerId) => changeOffer(state, receivedOffers(state), offerId, status),
  ],

  // 기업
  [
    'get',
    /^\/api\/companies\/me\/talents$/,
    (state, params) => {
      const valueOf = SORT_VALUE[params.sort ?? 'RECENT']
      return paginate(
        findTalents(state, fieldNameOf(params.fieldId)).sort((a, b) => valueOf(b) - valueOf(a)),
        params,
      )
    },
  ],
  [
    'get',
    /^\/api\/companies\/me\/talents\/recommendations$/,
    (state, { fieldId }) => {
      // 분야를 고르지 않았으면 우리 회사가 가장 많이 낸 백엔드로 추천한다
      const id = fieldId ?? (localStorage.getItem(NEW_COMPANY_KEY) ? null : PRACTICE_FIELDS[0].id)
      if (id === null) return { fieldId: null, fieldName: null, items: [] }
      const total = ({ practiceCount, submissionCount }) => practiceCount + submissionCount
      return {
        fieldId: id,
        fieldName: fieldNameOf(id),
        items: findTalents(state, fieldNameOf(id))
          .filter(({ offerStatus }) => !offerStatus)
          .sort((a, b) => total(b) - total(a) || (b.averageScore ?? 0) - (a.averageScore ?? 0))
          .slice(0, 3),
      }
    },
  ],
  [
    'get',
    /^\/api\/companies\/me\/talents\/(\d+)$/,
    (state, _, userId) => {
      const { solutions, ...talent } = getTalentOrFail(state, userId)
      return {
        ...talent,
        practices: solutions.filter(({ solutionType }) => solutionType === 'PRACTICE'),
        submissions: solutions.filter(({ solutionType }) => solutionType === 'SUBMISSION'),
        offers: sentOffers(state).filter((offer) => offer.userId === talent.userId),
      }
    },
  ],
  [
    'get',
    /^\/api\/companies\/me\/talents\/(\d+)\/solutions\/(\w+)\/(\d+)$/,
    (state, _, userId, type, id) => {
      const solution = getTalentOrFail(state, userId).solutions.find(
        ({ solutionType, solutionId }) => solutionType === type && solutionId === Number(id),
      )
      if (!solution) throw fail(404, `${type === 'PRACTICE' ? 'PRACTICE_' : ''}SUBMISSION_NOT_FOUND`)
      const { problem, ...rest } = solution
      const { situation, requirement, content, passScore, summary, items } = problem
      return {
        ...rest,
        situation,
        requirement,
        content,
        evaluation: items
          ? {
              totalScore: rest.totalScore,
              passScore,
              summary,
              items: items.map(([item, score, maxScore, reason]) => ({
                item,
                score,
                maxScore,
                verdict: score === maxScore ? 'MET' : score > 0 ? 'PARTIAL' : 'NONE',
                reason,
              })),
            }
          : null,
      }
    },
  ],
  [
    'post',
    /^\/api\/companies\/me\/headhunt-offers$/,
    (state, body) => {
      getTalentOrFail(state, body.userId)
      const { fieldId, ...rest } = body
      const offer = {
        ...rest,
        offerId: Math.max(...state.offers.map(({ offerId }) => offerId)) + 1,
        companyName: MY_COMPANY,
        fieldName: fieldNameOf(fieldId),
        status: 'PENDING',
        createdAt: daysAgo(0),
        expiresAt: daysAgo(-ANSWER_DAYS),
        respondedAt: null,
      }
      state.offers.push(offer)
      writeState(state)
      const { offerId, status, createdAt, expiresAt } = offer
      return { offerId, status, createdAt, expiresAt }
    },
  ],
  [
    'get',
    /^\/api\/companies\/me\/headhunt-offers$/,
    (state, params) =>
      paginate(
        sentOffers(state)
          .filter(({ status }) => !params.status || status === params.status)
          .map(withEmail),
        params,
      ),
  ],
  [
    'patch',
    /^\/api\/companies\/me\/headhunt-offers\/(\d+)$/,
    (state, { status }, offerId) => changeOffer(state, sentOffers(state), offerId, status),
  ],
]

// 요청 하나를 처리한다. 잠깐 기다리게 해서 '불러오는 중' 화면도 확인할 수 있게 한다
async function request(method, path, payload = {}) {
  await new Promise((resolve) => setTimeout(resolve, 300))
  const [, pattern, answer] = ROUTES.find((route) => route[0] === method && route[1].test(path))
  return { data: answer(readState(), payload, ...path.match(pattern).slice(1)) }
}

const headhuntSample = {
  get: (path, { params } = {}) => request('get', path, params),
  post: (path, body) => request('post', path, body),
  put: (path) => request('put', path),
  patch: (path, body) => request('patch', path, body),
  delete: (path) => request('delete', path),
}

export default headhuntSample
