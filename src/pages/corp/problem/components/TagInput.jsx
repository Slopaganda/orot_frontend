import { useState } from 'react'
import { Plus, Search, X } from 'lucide-react'

// 기술 태그 입력. 입력칸에 쓰고 Enter나 [추가]로 더하고, 더한 태그는 ✕로 뺀다
// - value: 더한 태그들. 예) ['Java', 'Redis']
// - onChange: 바뀐 목록을 통째로 넘겨 부른다
// - max: 더할 수 있는 최대 개수 (기본 10)
// - id: 입력칸의 id. 위의 이름(FieldLabel)과 연결한다
export default function TagInput({ value, onChange, max = 10, id }) {
  // 입력 중인 글자
  const [draft, setDraft] = useState('')

  // 최대 입력 개수 10 넘겼는지
  const full = value.length >= max

  // 앞뒤 공백을 뺀 글자를 태그로 더한다. 비었거나 이미 있거나(대소문자 무시) 가득 찼으면 더하지 않는다
  const add = () => {
    const tag = draft.trim()
    const exists = value.some((v) => v.toLowerCase() === tag.toLowerCase())
    if (tag && !exists && !full) onChange([...value, tag])
    setDraft('')
  }

  // Enter로 더한다. 한글을 조합하는 중(isComposing)의 Enter는 글자 확정이므로 넘어간다
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    e.preventDefault()
    add()
  }

  return (
    <div>
      {/* 입력 줄: 입력칸 + 개수 + [추가]. 칸에 커서가 있으면 테두리가 진해진다 */}
      <div className="flex min-h-[50px] items-center gap-2.5 rounded-[14px] border-[1.5px] border-line bg-surface pl-4 pr-2 focus-within:border-ink">
        <Search aria-hidden="true" size={18} className="flex-none text-muted" />
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={30}
          placeholder="예) Java, Redis, 트랜잭션"
          className="min-w-0 flex-1 bg-transparent text-[14.5px] outline-none"
        />
        <span className="text-xs font-bold text-muted/70">
          {value.length} / {max}
        </span>
        <button
          type="button"
          onClick={add}
          disabled={!draft.trim() || full}
          className="flex min-h-9 cursor-pointer items-center gap-1 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-bold disabled:cursor-default disabled:opacity-40"
        >
          <Plus aria-hidden="true" size={14} />
          추가
        </button>
      </div>

      {/* 더한 태그 목록. 없으면 안내 문구 */}
      <ul className="mt-3 flex flex-wrap gap-2">
        {value.map((tag) => (
          <li
            key={tag}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line bg-surface py-0 pl-3.5 pr-1.5 text-[13.5px] font-bold"
          >
            <span className="font-extrabold">#</span>
            {tag}
            <button
              type="button"
              aria-label={`${tag} 태그 빼기`}
              onClick={() => onChange(value.filter((v) => v !== tag))}
              className="ml-0.5 flex h-[22px] w-[22px] cursor-pointer items-center justify-center rounded-[7px] bg-canvas"
            >
              <X aria-hidden="true" size={13} />
            </button>
          </li>
        ))}
        {value.length === 0 && (
          <li className="flex min-h-9 items-center text-[13.5px] text-muted/70">
            아직 추가한 태그가 없어요. 태그가 없어도 게시할 수 있어요.
          </li>
        )}
      </ul>
    </div>
  )
}
