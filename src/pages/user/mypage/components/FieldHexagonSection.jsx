import { Hexagon } from 'lucide-react'

// '분야 육각형' 칸. 헤더 메뉴에서 옮겨 왔다
// 육각형은 3차 기능이라 화면과 API가 아직 없어서, 지금은 준비 중이라는 안내만 보여 준다
export default function FieldHexagonSection() {
  return (
    <section className="grid gap-x-6 gap-y-2 border-b border-ink/15 py-6 sm:grid-cols-[140px_1fr]">
      <h2 className="text-[14.5px] font-semibold text-muted sm:pt-3">분야 육각형</h2>

      <p className="flex items-center gap-2.5 text-[15px] font-semibold text-muted sm:pt-2.5">
        <Hexagon aria-hidden="true" size={20} />
        준비 중이에요. 문제를 풀수록 분야별 실력이 육각형으로 그려질 거예요.
      </p>
    </section>
  )
}
