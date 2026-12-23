// 알약 색 목록. 색을 늘리려면 한 줄 추가한다
const TONES = {
  green: 'border-green-line bg-green-bg text-green-ink',
  gray: 'border-gray-line bg-gray-bg text-gray-ink',
  orange: 'border-orange-line bg-orange-bg text-orange-ink',
  red: 'border-red-line bg-red-bg text-red-ink',
}

// 항목 이름 줄. id는 연결할 입력칸의 id(없으면 생략), title은 이름, text는 알약 문구, tone은 알약 색
// right는 줄 오른쪽 끝에 둘 내용(버튼 등)이다
export default function FieldLabel({ id, title, text, tone = 'gray', right }) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      {/* 이름. 누르면 id가 같은 입력칸에 커서가 간다 */}
      {id ? (
        <label htmlFor={id} className="text-base font-bold">
          {title}
        </label>
      ) : (
        <p className="text-base font-bold">{title}</p>
      )}

      {/* 알약. text가 있을 때만 그린다 */}
      {text && (
        <span
          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11.5px] font-extrabold ${TONES[tone]}`}
        >
          {text}
        </span>
      )}

      {/* 오른쪽 끝 내용 */}
      {right && <div className="ml-auto">{right}</div>}
    </div>
  )
}
