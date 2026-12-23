import { Check, LayoutGrid, RotateCcw, Search } from 'lucide-react'
import { useRef } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import { FIELDS } from '../../../../constants/fields.js'

// 분야 버튼 목록. 맨 앞의 '전체'는 분야 조건이 없다는 뜻이라 name이 빈 글자다
const FIELD_OPTIONS = [{ name: '', label: '전체', icon: LayoutGrid }, ...FIELDS.map(({ name, icon }) => ({ name, label: name, icon }))]

// 문제 목록의 필터: 검색, 직무 분야, 공개 여부. PC는 왼쪽에 두고, 좁은 화면은 서랍 안에 넣는다
export default function ProblemFilterPanel({ filters, canBookmark, onChange, onSearch, onReset }) {
  const { keyword, field, includePublic, includePrivate, bookmarkedOnly } = filters

  // 검색창 <form>. 초기화할 때 치다 만 글자를 비우려고 직접 가리킨다
  const searchForm = useRef(null)

  // 검색 버튼이나 엔터를 눌렀을 때. 입력한 검색어를 부모에게 넘긴다
  const handleSearch = (e) => {
    e.preventDefault()
    onSearch(new FormData(e.currentTarget).get('keyword'))
  }

  // 검색창에 치다 만 글자도 비우고 초기화한다
  const handleReset = () => {
    searchForm.current.reset()
    onReset()
  }

  return (
    <>
      {/* 검색창: 검색 버튼이나 엔터를 눌러야 검색한다. 주소의 검색어가 바뀌면 입력칸을 새로 만들어 맞춘다 */}
      <form
        ref={searchForm}
        role="search"
        onSubmit={handleSearch}
        className="flex min-h-10.5 items-center gap-2 rounded-xl bg-canvas py-1 pr-1 pl-4"
      >
        <Search size={17} aria-hidden="true" className="flex-none text-muted" />
        <input
          key={keyword}
          type="search"
          name="keyword"
          defaultValue={keyword}
          placeholder="문제, 기업, 기술 검색"
          aria-label="검색어"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
        <Button type="submit" size="sm">
          검색
        </Button>
      </form>

      {/* 직무 분야: 하나만 고른다. 전체는 name이 빈 글자라서 분야 조건이 없어진다. 선택 테두리(ring)가 항목 밖으로 1.5px 나와서, 항목 사이를 띄워 다음 항목에 가려지지 않게 한다 */}
      <nav aria-label="직무 분야" className="mt-4 flex flex-col gap-0.5">
        {FIELD_OPTIONS.map(({ name, label, icon: Icon }) => {
          const selected = field === name
          return (
            <button
              key={label}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange({ field: name })}
              className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3.5 text-[15px] ${
                selected ? 'bg-point-light font-extrabold text-ink ring-[1.5px] ring-point' : 'font-semibold text-label hover:bg-canvas'
              }`}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" className={selected ? 'text-point' : 'text-muted'} />
              {label}
            </button>
          )
        })}
      </nav>

      {/* 풀이 방식: 공개·비공개 문제를 각각 포함할지 */}
      <div className="mt-3 border-t border-line px-1.5 pt-3.5">
        <p className="mb-1.5 ml-2 text-[12.5px] font-extrabold text-muted">풀이 방식</p>
        <Checkbox label="공개 문제" checked={includePublic} onChange={(checked) => onChange({ includePublic: checked })} />
        <Checkbox label="비공개 문제" checked={includePrivate} onChange={(checked) => onChange({ includePrivate: checked })} />
      </div>

      {/* 관심 문제: 구직자에게만 보인다. 분야·풀이 방식과 함께 쓸 수 있다 */}
      {canBookmark && (
        <div className="mt-3 border-t border-line px-1.5 pt-2.5">
          <Checkbox label="관심 문제만 보기" checked={bookmarkedOnly} onChange={(checked) => onChange({ bookmarkedOnly: checked })} />
        </div>
      )}

      {/* 맨 아래: 필터 초기화. mt-auto로 패널이 길어도 바닥에 붙고, pt-3으로 위 항목과 선 사이를 띄운다 */}
      <div className="mt-auto pt-3">
        <div className="flex justify-center border-t border-line pt-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[13.5px] font-bold text-muted hover:bg-canvas"
          >
            <RotateCcw size={14} aria-hidden="true" />
            필터 초기화
          </button>
        </div>
      </div>
    </>
  )
}

// 체크 칸. 실제 체크박스는 숨기고 모양만 직접 그린다
function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex min-h-9.5 cursor-pointer items-center gap-2.5 rounded-[10px] px-2 text-[14.5px] font-bold text-label hover:bg-canvas">
      {/* peer: 숨긴 체크박스의 상태(체크, 포커스)에 따라 아래 모양 칸의 색이 바뀐다 */}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="flex h-5 w-5 flex-none items-center justify-center rounded-md border-[1.5px] border-field bg-surface text-transparent peer-checked:border-point peer-checked:bg-point peer-checked:text-surface peer-focus-visible:ring-3 peer-focus-visible:ring-point/25"
      >
        <Check size={13} strokeWidth={3.5} />
      </span>
      {label}
    </label>
  )
}
