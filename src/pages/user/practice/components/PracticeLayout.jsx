// 연습 문제 화면들의 본문 틀. 머리 줄은 UserLayout의 공통 헤더를 쓴다
// wide면 UserLayout의 최대 너비를 그대로 써서 실무 문제 목록·마이페이지와 폭을 맞춘다
export default function PracticeLayout({ children, wide = false }) {
  return <div className={`pb-10 ${wide ? '' : 'mx-auto max-w-240'}`}>{children}</div>
}
