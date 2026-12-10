// 알약 색 목록. 색을 늘리려면 한 줄 추가한다
const TONES = {
  success: 'bg-success/10 text-success',
  muted: 'bg-muted/10 text-muted',
  rust: 'bg-rust/10 text-rust',
}

// 입력칸 위의 이름 줄. id는 연결할 입력칸의 id(입력칸이 하나가 아니면 생략), text가 있으면 이름 옆에 알약을 달고 tone으로 색을 정한다
export default function FieldLabel({ id, title, text, tone = 'muted' }) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      {/* 이름. 누르면 id가 같은 입력칸에 커서가 간다 */}
      {id ? (
        <label htmlFor={id} className="text-base font-bold">{title}</label>
      ) : (
        <p className="text-base font-bold">{title}</p>
      )}

      {/* 알약. text가 있을 때만 그린다 */}
      {text && (
        <span className={`rounded-full px-[9px] py-[3px] text-[11.5px] font-extrabold ${TONES[tone]}`}>{text}</span>
      )}
    </div>
  )
}
