import { Search } from 'lucide-react'
import Input from '../../../../../components/ui/Input.jsx'
import { FIELDS } from '../../../../../constants/fields.js'

// 분야 칩의 첫 항목. value가 빈 글자면 거르지 않는다
const FIELD_OPTIONS = [{ label: '전체', value: '' }, ...FIELDS.map(({ name }) => ({ label: name, value: name }))]

// 풀이 목록 위의 검색칸과 분야 칩
export default function SolutionToolbar({ keyword, onSearch, field, onFieldChange }) {
  // 엔터를 누르면 입력한 말로 검색한다
  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch(new FormData(event.currentTarget).get('keyword').trim())
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* 검색칸: 돋보기를 겹쳐 놓아서 왼쪽 여백을 넓힌다 */}
      <form onSubmit={handleSubmit} role="search" className="relative w-full sm:w-72">
        <Search
          aria-hidden="true"
          size={16}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
        />
        <Input
          type="search"
          aria-label="문제 제목 또는 기업 검색"
          placeholder="문제 제목 또는 기업 검색"
          name="keyword"
          defaultValue={keyword}
          className="pl-10"
        />
      </form>

      {/* 분야 칩: 하나만 고른다 */}
      <div role="group" aria-label="분야" className="flex flex-wrap gap-1.5">
        {FIELD_OPTIONS.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={field === value}
            onClick={() => onFieldChange(value)}
            className="min-h-9 cursor-pointer rounded-lg border border-line bg-surface px-3.5 text-[13.5px] font-bold text-label aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
