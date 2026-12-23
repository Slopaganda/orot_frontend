// 넓은 화면(lg 이상)에서 공통 머리 줄과 UserLayout 본문의 위아래 여백을 뺀 높이.
// 머리 줄 86px(화면에서 잰 값) + 본문 위아래 여백 24px씩. 머리 줄 높이가 바뀌면 같이 고친다
const FIT_HEIGHT = 'lg:h-[calc(100dvh-134px)]'

// 연습 문제 화면들의 본문 틀. 머리 줄은 UserLayout의 공통 헤더를 쓴다
// - children: 본문
// - fit: 넓은 화면에서 화면 높이에 맞춘다. 본문이 남은 높이를 채우고, 넘치는 내용은 본문 안에서 스크롤한다
//   폭도 UserLayout의 최대 너비를 벗어나 화면 양쪽에 32px씩만 남기고 넓게 쓴다
export default function PracticeLayout({ children, fit = false }) {
  return (
    <div
      className={
        fit
          ? `flex flex-col pb-10 lg:relative lg:left-1/2 lg:w-[calc(100vw-64px)] lg:-translate-x-1/2 lg:pb-0 ${FIT_HEIGHT}`
          : 'mx-auto max-w-240 pb-10'
      }
    >
      {children}
    </div>
  )
}
