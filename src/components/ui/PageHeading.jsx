// PC 화면 맨 위 줄. 왼쪽에 제목과 설명, 오른쪽 끝에 children(정렬 같은 것)을 둔다. 실무 문제 목록과 마이페이지가 같은 높이에서 시작하도록 함께 쓴다
export default function PageHeading({ title, description, children }) {
  return (
    <div className="mb-4 hidden items-center justify-between gap-4 lg:flex">
      <div>
        <h1 className="text-[32px] font-extrabold tracking-[-0.035em]">{title}</h1>
        <p className="mt-1 text-sm break-keep text-muted">{description}</p>
      </div>
      {children}
    </div>
  )
}
