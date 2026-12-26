// 분야 상담의 질문 3개. 서버도 같은 문구로 저장하고 restoreConsults가 이 문구로 상담을 찾으므로, 바꿀 때는 백엔드와 함께 바꾼다
// 보기는 [문구, 분야 이름]이고, 분야 이름은 constants/fields.js와 같아야 한다
export const STEPS = [
  {
    question: '어떤 일을 할 때 가장 재미있어요?',
    options: [
      ['보기 좋고 쓰기 편한 화면 만들기', '프론트엔드'],
      ['뒤에서 돌아가는 로직 짜기', '백엔드'],
      ['숫자에서 의미 찾기', '데이터'],
      ['반복되는 일을 자동으로 돌리기', 'DevOps'],
      ['알아서 답하는 기능 만들기', 'AI'],
      ['허점을 먼저 찾아 막기', '보안'],
    ],
  },
  {
    question: '사용자가 갑자기 몰려 서비스가 느려졌어요. 뭐부터 궁금해요?',
    options: [
      ['어떤 요청이 오래 걸리는지', '백엔드'],
      ['서버를 어떻게 늘릴지', 'DevOps'],
      ['기다리는 사람이 뭘 보고 있는지', '프론트엔드'],
      ['언제, 왜 몰렸는지', '데이터'],
      ['다음엔 미리 알 수 있을지', 'AI'],
      ['혹시 공격은 아닌지', '보안'],
    ],
  },
  {
    question: '마지막 질문이에요. 지금 하나를 배운다면 뭐가 끌려요?',
    options: [
      ['화면을 부드럽게 움직이기', '프론트엔드'],
      ['데이터베이스 빠르게 쓰기', '백엔드'],
      ['데이터를 모으고 다듬기', '데이터'],
      ['배포 자동으로 돌리기', 'DevOps'],
      ['AI 모델을 서비스에 붙이기', 'AI'],
      ['취약점 찾아 막기', '보안'],
    ],
  },
]

// 분야 설명과, 한 분야만 골랐을 때 함께 권할 가까운 분야
const FIELD_INFO = {
  백엔드: { why: '화면 뒤에서 요청을 처리하고 데이터를 지키는 분야예요.', next: 'DevOps' },
  프론트엔드: { why: '사용자가 직접 보고 누르는 화면을 만드는 분야예요.', next: '백엔드' },
  데이터: { why: '쌓인 기록을 모으고 다듬어 의미를 찾는 분야예요.', next: 'AI' },
  DevOps: { why: '배포와 서버를 자동으로, 안정적으로 굴리는 분야예요.', next: '백엔드' },
  AI: { why: '모델을 골라 실제 서비스에 쓸 수 있게 만드는 분야예요.', next: '데이터' },
  보안: { why: '약한 곳을 먼저 찾아 서비스를 지키는 분야예요.', next: '백엔드' },
}

// 직접 쓴 답에서 분야를 알아내는 단어. '데이터베이스'가 데이터로 가지 않게 백엔드를 먼저 본다
const FIELD_HINTS = [
  ['백엔드', /백엔드|로직|서버|요청|데이터베이스|\b(api|db)\b/i],
  ['프론트엔드', /프론트|화면|디자인|애니메이션|\bui\b/i],
  ['데이터', /데이터|숫자|통계|분석/],
  ['DevOps', /배포|인프라|클라우드|자동|\bdevops\b/i],
  ['AI', /인공지능|머신|모델|\bai\b/i],
  ['보안', /보안|공격|해킹|취약|허점/],
]

// 직접 쓴 답에 맞는 분야 이름. 지금 질문(step)의 보기와 같은 문구면 그 분야로 보고, 알 수 없으면 undefined
export function findField(text, step) {
  const option = STEPS[step].options.find(([label]) => label === text)
  return option?.[1] ?? FIELD_HINTS.find(([, pattern]) => pattern.test(text))?.[0]
}

// 연못의 오리가 있을 분야. 상담이 끝나면 추천 분야, 그 전에는 마지막에 고른 분야다. 아직 고르지 않았으면 undefined
export const getCurrentField = (picks) =>
  picks.length >= STEPS.length ? getConsultResult(picks).field : picks.at(-1)?.[1]

// 고른 답(picks: [문구, 분야 이름] 목록)으로 어울리는 분야를 정한다. 수가 같으면 나중에 고른 쪽이 앞선다
export function getConsultResult(picks) {
  const scores = {}
  picks.forEach(([, field], index) => {
    scores[field] = (scores[field] ?? 0) + 1 + index * 0.1
  })
  const [field, runnerUp] = Object.keys(scores).sort((a, b) => scores[b] - scores[a])
  const second = runnerUp ?? FIELD_INFO[field].next
  const answers = picks.filter((pick) => pick[1] === field).map(([label]) => `‘${label}’`)

  return {
    field,
    why: `${answers.join(', ')}에 끌린다고 하셨죠. ${FIELD_INFO[field].why}`,
    second,
    secondWhy: FIELD_INFO[second].why,
  }
}

export const RESULT_MESSAGE = '고르신 답을 따라 헤엄쳐 보니 여기에 도착했어요.'

// 서버에 글로 저장된 지난 대화에서 상담(질문 3개와 답, 결과)을 찾아, 결과 글을 결과 카드로 바꾼다
// 질문 문구가 다르거나 답의 분야를 알 수 없으면 저장된 글을 그대로 둔다
export function restoreConsults(entries) {
  return entries.map((entry, index) => {
    const start = index - STEPS.length * 2
    if (start < 0 || entry.role !== 'bot') return entry

    const picks = STEPS.map(({ question }, step) => {
      const [asked, answer] = entries.slice(start + step * 2)
      const isAnswer = asked.role === 'bot' && asked.text === question && answer.role === 'user'
      return [answer.text, isAnswer ? findField(answer.text, step) : undefined]
    })
    return picks.every(([, field]) => field)
      ? { ...entry, text: RESULT_MESSAGE, result: getConsultResult(picks) }
      : entry
  })
}
