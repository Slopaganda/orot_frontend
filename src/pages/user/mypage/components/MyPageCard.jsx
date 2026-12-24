// 마이페이지의 칸 하나. 흰 바탕에 제목이 있고, 그 아래에 내용을 넣는다. compact면 위아래 여백을 줄인다
export default function MyPageCard({ title, compact = false, children }) {
  return (
    <section className={`rounded-[18px] border border-line bg-surface px-5.5 ${compact ? 'py-4' : 'py-5'}`}>
      {title && <h3 className="mb-3 text-lg font-extrabold">{title}</h3>}
      {children}
    </section>
  )
}
