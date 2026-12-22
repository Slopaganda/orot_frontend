import FieldChip from '../../../../components/ui/FieldChip.jsx'

// 문제 상세 위쪽: 분야 칩, 제목, 기술 태그. 답안 검토의 문제 정보와 같은 흰 카드에 담는다
export default function ProblemDetailHeader({ problem }) {
  const { fieldNames, title, tags } = problem

  return (
    <header className="mt-3 rounded-3xl border border-gray-line bg-surface p-5 sm:px-6">
      {/* 분야는 여러 개일 수 있다 */}
      <div className="flex flex-wrap gap-1.5">
        {fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </div>
      {/* 제목은 필수이다 */}
      <h1 className="mt-2 text-[22px] leading-[1.3] font-extrabold tracking-[-0.035em] break-keep">{title}</h1>
      {/* 태그는 없을 수 있다 */}
      {tags.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-lg border border-line bg-surface px-2.75 py-1 text-xs font-bold text-label"
            >
              #{tag}
            </li>
          ))}
        </ul>
      )}
    </header>
  )
}
