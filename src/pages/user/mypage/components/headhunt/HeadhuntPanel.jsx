// 포지션 제안 탭의 바깥 틀. 연습 기록과 같은 모양이다
// 넓은 화면에서는 내용만큼 늘어나다가, 남은 화면 높이(화면 - 헤더·제목·여백 13.625rem)를 넘으면 안쪽만 스크롤한다
export default function HeadhuntPanel({ label, children }) {
  return (
    <section
      aria-label={label}
      className="flex flex-col rounded-[22px] bg-surface p-3 shadow-md ring-1 ring-ink/5 lg:max-h-[max(24rem,calc(100dvh-13.625rem))]"
    >
      <div className="flex min-h-0 flex-col rounded-[20px] bg-canvas p-3.5 sm:p-5">{children}</div>
    </section>
  )
}
