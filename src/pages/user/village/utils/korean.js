// 단어 끝에 받침이 있으면 first, 없으면 second를 붙인다. 카페를, 빵집을
export function withJosa(word, first, second) {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 > 0
  return word + (hasBatchim ? first : second)
}
