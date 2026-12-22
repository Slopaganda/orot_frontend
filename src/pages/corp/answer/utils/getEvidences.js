// 판정에서 근거 목록을 꺼낸다. [{ point, quote }]를 돌려준다
// 필수 기준은 조건별 근거(evidences)가 오고, 옛 평가나 탈락 기준은 인용(quote) 하나만 와서 하나짜리 목록으로 맞춘다
export function getEvidences(verdict) {
  if (!verdict) return []

  if (verdict.evidences?.length > 0) {
    return verdict.evidences.map(({ point, quote }) => ({ point: point ?? '', quote: quote ?? '' }))
  }

  return verdict.quote ? [{ point: '', quote: verdict.quote }] : []
}
