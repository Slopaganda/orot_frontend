import { Search, X } from 'lucide-react'
import Input from '../../../../components/ui/Input.jsx'

// 인재 목록의 닉네임 검색창. 검색어는 엔터를 칠 때 적용한다(문제 관리 목록과 같다)
export default function NicknameSearch({ nickname, onSearch }) {
  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(new FormData(e.currentTarget).get('nickname').trim())
  }

  return (
    <form onSubmit={handleSubmit} role="search" className="relative w-full sm:w-72">
      <Search
        aria-hidden="true"
        size={17}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-corp-text-4"
      />
      {/* 주소의 검색어가 바뀌면 입력칸을 새로 만들어 맞춘다 */}
      <Input
        key={nickname}
        name="nickname"
        defaultValue={nickname}
        maxLength={20}
        placeholder="닉네임 검색"
        aria-label="닉네임 검색"
        className="pr-10 pl-10"
      />

      {/* 적용된 검색어가 있을 때만 보이는 지우기 버튼 */}
      {nickname && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={() => onSearch('')}
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-corp-text-4 hover:bg-corp-canvas hover:text-ink"
        >
          <X aria-hidden="true" size={16} />
        </button>
      )}
    </form>
  )
}
