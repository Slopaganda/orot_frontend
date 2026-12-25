import { PATH, practiceProblemPath, submissionSolvePath } from '../../../../constants/paths.js'
import { parseServerTime } from '../../submission/utils/time.js'

// 메인 위쪽의 제목(두 줄), 설명, 버튼 두 개에 들어갈 내용을 정한다

const VIEW_PRACTICE = { label: '연습 문제 보기', to: PATH.PRACTICE }

// 로그인하지 않았을 때
export const GUEST_HERO = {
  title: ['이름 대신,', '풀이로 보여 주세요.'],
  description: '학교·나이·사진 없이, 기업은 익명 번호와 풀이만 봐요.',
  primary: { label: '문제 둘러보기', to: PATH.PROBLEMS },
  // 이동하지 않고 평가 안내 창을 여는 버튼이라 to를 두지 않는다
  secondary: { label: '어떻게 평가하나요?' },
}

// 남은 시간을 가장 큰 단위 하나로 바꾼다. 예) '3일', '5시간', '20분'
function toLeftText(ms) {
  const minutes = Math.max(1, Math.floor(ms / 60_000))
  if (minutes < 60) return `${minutes}분`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간`
  return `${Math.floor(minutes / (60 * 24))}일`
}

// 로그인했을 때. drafts는 마감이 가까운 순서로 줄 세운 쓰다 멈춘 풀이(불러오지 못했으면 undefined), now는 지금 시각(ms)
// practiceDrafts는 마지막에 쓴 순서로 줄 세운 쓰다 멈춘 연습 풀이
export function getUserHero(drafts, now, practiceDrafts) {
  const title = ['오늘은', '뭐부터 풀까요?']

  // 풀이가 있는데 없다고 말하지 않도록, 불러오지 못한 것과 정말 없는 것을 나눈다
  if (!drafts) {
    return {
      title,
      description: '쓰다 멈춘 풀이를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.',
      primary: { label: '기업 문제 보기', to: PATH.PROBLEMS },
      secondary: VIEW_PRACTICE,
    }
  }

  // 화면을 켜 둔 사이에 마감이 지난 풀이는 뺀다
  const openDrafts = drafts.filter((draft) => parseServerTime(draft.deadlineAt) > now)

  if (openDrafts.length === 0 && practiceDrafts.length > 0) {
    return {
      title,
      description: `쓰다 멈춘 연습 문제 풀이가 ${practiceDrafts.length}개 있어요. ${practiceDrafts.length > 1 ? '마지막에 쓰던 문제부터 ' : ''}이어서 풀어 보세요.`,
      primary: { label: '이어서 풀기', to: practiceProblemPath(practiceDrafts[0].practiceProblemId) },
      secondary: { label: '기업 문제 보기', to: PATH.PROBLEMS },
    }
  }

  if (openDrafts.length === 0) {
    return {
      title,
      description: '쓰다 멈춘 풀이가 없어요. 새 문제를 골라 보세요.',
      primary: { label: '기업 문제 보기', to: PATH.PROBLEMS },
      secondary: VIEW_PRACTICE,
    }
  }

  const [next] = openDrafts
  const left = toLeftText(parseServerTime(next.deadlineAt) - now)
  return {
    title,
    description: `쓰다 멈춘 기업 문제 풀이가 ${openDrafts.length}개 있어요. ${openDrafts.length > 1 ? '가장 빠른 마감' : '마감'}까지 ${left} 남았어요.`,
    primary: { label: '이어서 쓰기', to: submissionSolvePath(next.submissionId) },
    secondary: VIEW_PRACTICE,
  }
}
