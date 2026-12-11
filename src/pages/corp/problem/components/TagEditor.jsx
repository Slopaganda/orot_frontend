import { useState } from 'react'
import { Search, X } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'

// 태그 제한(서버와 같다): 개수, 글자 수
const TAG_MAX = 10
const TAG_LENGTH = 30

// 3단계 ②: 기술 태그 입력과 삭제
// - value: 태그 목록
// - onChange: 바뀐 목록을 넘겨 부른다
// - disabled: 저장·게시 중이면 못 고친다
export default function TagEditor({ value, onChange, disabled }) {
  // 입력칸에 쓰고 있는 글
  const [text, setText] = useState('')
  const full = value.length >= TAG_MAX

  // 빈 글과 이미 있는 태그는 넣지 않는다
  const add = () => {
    const tag = text.trim()
    if (tag && !value.includes(tag) && !full) onChange([...value, tag])
    setText('')
  }

  const handleKeyDown = (e) => {
    // 한글을 조합하는 중의 Enter는 무시한다
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) add()
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <label htmlFor="problem-tag" className="text-sm font-extrabold">
          기술 태그
        </label>
        <span className="rounded-full bg-point-light px-2.5 py-1 text-xs font-bold text-point">
          {value.length} / {TAG_MAX}
        </span>
      </div>

      {/* 입력칸: Enter나 [+ 추가]로 넣는다 */}
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line py-1.5 pl-3 pr-1.5 focus-within:border-point">
        <Search aria-hidden="true" size={16} className="flex-none text-muted" />
        <input
          id="problem-tag"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={TAG_LENGTH}
          disabled={disabled || full}
          placeholder="태그를 입력하고 Enter"
          className="min-w-0 flex-1 text-sm outline-none"
        />
        <Button onClick={add} disabled={disabled || full || !text.trim()} variant="outline" size="sm">
          + 추가
        </Button>
      </div>

      {/* 추가한 태그 */}
      {value.length === 0 && <p className="mt-4 text-[13px] text-muted">아직 추가한 태그가 없어요.</p>}
      <ul className="mt-3 flex flex-wrap gap-2">
        {value.map((tag) => (
          <li key={tag} className="flex items-center gap-1.5 rounded-full border border-point-line bg-point-light py-1.5 pl-3 pr-2 text-[13px] font-bold">
            # {tag}
            <button type="button" disabled={disabled} aria-label={`${tag} 태그 삭제`} onClick={() => onChange(value.filter((t) => t !== tag))}>
              <X aria-hidden="true" size={14} />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
