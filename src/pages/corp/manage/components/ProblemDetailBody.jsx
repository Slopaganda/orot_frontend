import { useState } from 'react'
import Markdown from '../../../../components/ui/Markdown.jsx'

// 탭 목록. 어느 글을 보여 줄지 problem의 키로 정한다
const TABS = [
  { id: 'situation', label: '상황', key: 'situation' },
  { id: 'requirement', label: '요구사항', key: 'requirement' },
  { id: 'criteria', label: '평가 기준', key: 'criteria' },
]

// 문제 상세의 본문 카드. 상황·요구사항·평가 기준 탭을 오간다
export default function ProblemDetailBody({ problem }) {
  // 지금 고른 탭의 id. 처음에는 '상황' 탭을 보여 준다
  const [tab, setTab] = useState('situation')

  // 좌우 방향키로 옆 탭을 고르고 커서도 옮긴다. 끝에서는 반대쪽 끝으로 간다
  const moveTab = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = TABS.findIndex(({ id }) => id === tab)
    const next = TABS[(index + step + TABS.length) % TABS.length].id
    setTab(next)
    document.getElementById(`problem-tab-${next}`).focus()
  }

  return (
    // PC: 내용이 짧아도 카드가 약 500px(제목 카드와 합쳐 구직자 상세와 비슷한 높이)보다 작아지지 않고, 길면 탭 안에서 스크롤한다
    <article className="min-w-0 overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-ink/5 lg:flex lg:max-h-full lg:min-h-125 lg:flex-col">
      <div
        role="tablist"
        aria-label="문제 내용"
        className="flex flex-none gap-7 border-b border-line bg-canvas px-5 md:px-8"
      >
        {/* 탭 버튼들. 고른 탭은 아래에 검은 밑줄이 생긴다 */}
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            id={`problem-tab-${id}`}
            type="button"
            role="tab"
            aria-controls={`problem-panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onKeyDown={moveTab}
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px min-h-13 cursor-pointer border-b-2 text-base font-extrabold tracking-[-0.02em] ${
              tab === id ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 탭마다 내용 칸을 하나씩 만들고, 고른 탭의 칸만 보여 준다 */}
      {TABS.map(({ id, key }) => (
        <div
          key={id}
          id={`problem-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`problem-tab-${id}`}
          hidden={tab !== id}
          className="px-5 py-6 md:px-8 md:py-7 lg:min-h-0 lg:flex-1 lg:overflow-y-auto"
        >
          {problem[key] ? (
            <Markdown className="text-[15px] leading-[1.78] break-words text-label">{problem[key]}</Markdown>
          ) : (
            <p className="text-sm text-muted">작성한 내용이 없어요.</p>
          )}
        </div>
      ))}
    </article>
  )
}
