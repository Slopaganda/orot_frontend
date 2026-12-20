import { Search, X } from 'lucide-react'
import Input from '../../../../components/ui/Input.jsx'
import { FIELDS } from '../../../../constants/fields.js'

// 목록 위의 제목 검색창과 분야 칩. 검색어는 엔터를 칠 때 적용한다(구직자 목록과 같다)
export default function ProblemFilterBar({ keyword, field, showField, onSearch, onField }) {
  //
  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch(new FormData(event.currentTarget).get('keyword').trim())
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <form onSubmit={handleSubmit} role="search" className="relative w-full sm:w-72">
        <Search
          aria-hidden="true"
          size={17}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-corp-text-4"
        />
        {/* 제목 검색 입력칸. 엔터를 치면 검색어가 적용된다 */}
        <Input
          key={keyword}
          type="text"
          name="keyword"
          defaultValue={keyword}
          maxLength={50}
          placeholder="문제 제목 검색"
          aria-label="문제 제목 검색"
          className="pr-10 pl-10"
        />

        {/* 적용된 검색어가 있을 때만 보이는 지우기 버튼. 누르면 검색어를 비우고 전체 목록으로 돌아간다 */}
        {keyword && (
          <button
            type="button"
            aria-label="검색어 지우기"
            onClick={() => onSearch('')}
            className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-corp-text-4 hover:bg-corp-canvas hover:text-ink"
          >
            <X aria-hidden="true" size={16} />
          </button>
        )}
      </form>

      {/* 분야 칩. 모집 중·마감에서만 보인다 */}
      {showField && (
        <div role="group" aria-label="분야" className="ml-auto flex flex-wrap justify-end gap-2">
          {FIELDS.map(({ name }) => {
            const selected = field === name
            return (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                onClick={() => onField(selected ? '' : name)}
                className={`min-h-9 rounded-full border px-3.5 text-[13px] font-extrabold ${
                  selected
                    ? 'border-corp-navy bg-corp-navy text-surface'
                    : 'border-gray-line bg-surface text-muted hover:text-ink'
                }`}
              >
                {name}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
