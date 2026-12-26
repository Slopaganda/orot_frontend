// 첫 메뉴에서만 보여 주는 예시 질문. 선택하면 일반 질문처럼 AI에게 보낸다.
export const GUIDE_QUESTIONS = [
  '제출한 답을 고칠 수 있나요?',
  '비공개 문제는 뭐가 달라요?',
  '포인트는 어떻게 받아요?',
  '평가 결과는 언제 나와요?',
]

export const PROBLEM_QUESTIONS = ['느린 API 고치는 문제 있어요?', '트랜잭션 연습하고 싶어요', '처음인데 뭐부터 풀까요?']

export const COMFORT_QUESTIONS = ['또 떨어졌어요', '뭘 해야 할지 모르겠어요', '남들보다 늦은 것 같아요', '그냥 지쳤어요']

// 첫 화면에서 여는 메뉴. title은 좁은 창에서 두 줄로 나눠 쓴다
export const MENUS = {
  guide: {
    purpose: 'GUIDE',
    title: ['이용 방법', '안내'],
    description: ['아래에서 고르거나', '직접 물어보세요.'],
    questions: GUIDE_QUESTIONS,
  },
  problems: {
    purpose: 'PROBLEM',
    title: ['어떤 문제를', '찾아요?'],
    description: ['기술 이름이나 상황을', '편하게 말해 주세요.'],
    questions: PROBLEM_QUESTIONS,
  },
  comfort: {
    purpose: 'COMFORT',
    title: ['오늘 좀', '지쳤어요'],
    description: ['아래에서 고르거나', '편하게 털어놔도 돼요.'],
    questions: COMFORT_QUESTIONS,
  },
}

// 오리를 누르면 차례로 하는 말. question이 없으면 분야 상담을 시작한다
export const TIPS = [
  { text: '비공개 문제가 뭐가 다른지 알려 드릴까요?', question: '비공개 문제는 뭐가 달라요?', purpose: 'GUIDE' },
  { text: '뭘 풀지 고민되면 제가 골라 드릴게요.', question: '처음인데 뭐부터 풀까요?', purpose: 'PROBLEM' },
  { text: '포인트를 어디에 쓰는지 궁금해요?', question: '포인트는 어디에 써요?', purpose: 'GUIDE' },
  { text: '분야를 못 정했으면 저랑 얘기해 봐요.' },
]
