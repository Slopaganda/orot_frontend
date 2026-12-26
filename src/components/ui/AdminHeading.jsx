// 관리자 화면 맨 위 줄. 글자 모양은 PageHeading과 같고, 좁은 화면에서도 보인다. children은 오른쪽 끝에 둔다
export default function AdminHeading({ title, description, children }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-[-0.035em] md:text-[32px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {children}
    </div>
  )
}
