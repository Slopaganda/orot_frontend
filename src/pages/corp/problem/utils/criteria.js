// 평가 기준의 세 항목. title은 화면에 보이고, 저장하는 글에서 항목을 나누는 제목으로도 쓴다
// 서버(CriteriaParser)도 이 제목으로 항목을 나누므로, 문구를 바꾸면 서버도 같이 바꿔야 한다
export const CRITERIA_SECTIONS = [
  {
    key: 'required',
    title: '통과하려면 꼭 포함돼야 해요',
    description: '모두 충족한 풀이만 통과해요.',
    placeholder: '예) 장애 원인을 한 가지 이상 근거와 함께 설명한다',
  },
  {
    key: 'disqualifying',
    title: '이런 내용이 있으면 탈락이에요',
    description: '꼭 포함할 내용을 채웠어도, 여기에 해당하면 탈락해요.',
    placeholder: '예) 원인 설명 없이 서버 증설만 제안한다',
    optional: true,
  },
  {
    key: 'guidelines',
    title: '애매할 땐 이렇게 봐 주세요',
    description: '비워 두면 애매한 풀이는 통과로 봐요.',
    placeholder: '예) 용어가 틀려도 원리를 맞게 설명했으면 인정한다',
    optional: true,
  },
]

// "-"나 "1."처럼 목록 기호만 있는 줄
const BULLET_ONLY = /^\s*(?:[-*•·▪◦]|\d+[.)]|[①-⑳])\s*$/

// 공백과 문장부호를 뺀 글. 제목에 "##"나 "**"가 붙어 있어도 같은 제목으로 본다(서버와 같은 규칙)
const toHeaderKey = (text) => text.replace(/[\s!-/:-@[-`{-~]/g, '')
const KEY_BY_HEADER = new Map(CRITERIA_SECTIONS.map(({ key, title }) => [toHeaderKey(title), key]))

// 세 항목 → 저장할 글 하나. 비어 있는 항목은 제목도 넣지 않는다
export function joinCriteria(criteria) {
  return CRITERIA_SECTIONS.filter(({ key }) => criteria[key].trim())
    .map(({ key, title }) => `${title}\n${criteria[key].trim()}`)
    .join('\n\n')
}

// 저장한 글 → 세 항목. 제목이 없는 글은 모두 꼭 포함할 내용으로 본다
export function splitCriteria(text) {
  const lines = { required: [], disqualifying: [], guidelines: [] }
  let current = 'required'

  for (const line of (text ?? '').split(/\r?\n/)) {
    if (BULLET_ONLY.test(line)) continue

    // "제목: 내용"처럼 한 줄에 쓴 글은 콜론 뒤를 내용으로 넣는다
    const [head, ...rest] = line.split(':')
    const key = KEY_BY_HEADER.get(toHeaderKey(head))
    if (key) current = key

    const content = key ? rest.join(':').trim() : line
    if (!key || content) lines[current].push(content)
  }

  return Object.fromEntries(Object.entries(lines).map(([key, value]) => [key, value.join('\n').trim()]))
}

// 꼭 포함할 내용을 썼는지. 목록 기호나 문장부호만 있으면 쓰지 않은 것으로 본다(서버의 게시 조건과 같다)
export function hasRequiredCriteria({ required }) {
  return required.split('\n').some((line) => !BULLET_ONLY.test(line) && /[\p{L}\p{Nd}]/u.test(line))
}
