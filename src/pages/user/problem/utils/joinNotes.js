// 참여 전에 알려 줄 점. 마감됐으면 참여할 수 없다고만 알리고,
// 제한 시간이 있으면(비공개 문제) 다시 도전할 수 없다고 알린다
export function getJoinNotes(timeLimitMinutes, closed) {
  if (closed) return ['접수가 마감돼 더 이상 참여할 수 없어요.']
  if (timeLimitMinutes != null) {
    return [`참여 후 ${timeLimitMinutes}분 안에 풀어야 해요.`, '풀이 도중에 취소하면 다시 도전할 수 없어요.']
  }
  return ['마감 전까지 시간 제한 없이 풀 수 있어요.', '풀이 도중에 취소해도 다시 도전할 수 있어요.']
}
