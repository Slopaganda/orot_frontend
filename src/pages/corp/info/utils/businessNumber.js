// 사업자등록번호 10자리를 123-45-67890 모양으로 끊는다
export function toBusinessNumberText(number) {
  return `${number.slice(0, 3)}-${number.slice(3, 5)}-${number.slice(5)}`
}
