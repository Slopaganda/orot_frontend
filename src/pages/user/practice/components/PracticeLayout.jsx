// 연습 문제 화면들의 본문 틀. 머리 줄은 UserLayout의 공통 헤더를 쓴다
// wide면 UserLayout의 최대 너비를 그대로 써서 실무 문제 목록·마이페이지와 폭을 맞추고, PC에서는 화면 높이에 맞춘다(헤더·여백 8rem 제외)
export default function PracticeLayout({ children, wide = false }) {
  return (
    <div
      className={`pb-10 ${wide ? 'lg:flex lg:h-[calc(100dvh-8rem)] lg:min-h-110 lg:flex-col lg:pb-0' : 'mx-auto max-w-240'}`}
    >
      {children}
    </div>
  )
}
