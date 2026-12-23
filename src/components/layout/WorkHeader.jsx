// 작업 화면(풀이 작성·문제 출제) 위쪽 줄: 가운데에 화면 제목, 오른쪽에 children(저장 상태, 나가기 버튼)
// 왼쪽은 제목을 가운데에 두려고 비워 둔다
export default function WorkHeader({ title, children }) {
  return (
    <header className="grid h-17 flex-none grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-[clamp(1rem,3vw,2rem)]">
      <span aria-hidden="true" />
      <h1 className="text-[17px] font-extrabold tracking-tight">{title}</h1>
      <div className="flex items-center gap-3.5 justify-self-end">{children}</div>
    </header>
  )
}
