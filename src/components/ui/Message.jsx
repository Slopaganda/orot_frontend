// 로딩·에러·빈 목록 안내 칸. 안에 글자와 버튼을 같이 넣을 수 있다
// 부모가 flex-col이면 남는 높이를 채운다
export default function Message({ children }) {
  return (
    <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-3 rounded-[22px] bg-surface px-6 py-16 text-center text-sm font-semibold text-muted shadow-sm ring-1 ring-ink/5">
      {children}
    </div>
  )
}
