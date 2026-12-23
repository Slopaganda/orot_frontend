import { X } from 'lucide-react'
import { useState } from 'react'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'
import Markdown from '../../../submission/components/Markdown.jsx'

// 탭 목록. 어느 글을 보여 줄지 detail의 키로 정한다
const TABS = [
  { id: 'situation', label: '상황' },
  { id: 'requirement', label: '요구사항' },
]

// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다
const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 풀이 상세의 문제 보기 창. 상황·요구사항을 탭으로 오가고, 글이 길면 창 안에서 스크롤한다. 바깥을 누르거나 Esc를 누르면 닫힌다
export default function ProblemDialog({ detail, onClose }) {
  // 지금 고른 탭의 id
  const [tab, setTab] = useState('situation')

  // 태그는 풀이 상세 응답에 있다. 없으면 빈 배열이다
  const tags = detail.tags ?? []

  const texts = { situation: detail.situation, requirement: detail.requirement }

  // 좌우 방향키로 옆 탭을 고르고 커서도 옮긴다. 끝에서는 반대쪽 끝으로 간다
  const moveTab = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = TABS.findIndex(({ id }) => id === tab)
    const next = TABS[(index + step + TABS.length) % TABS.length].id
    setTab(next)
    document.getElementById(`detail-tab-${next}`).focus()
  }

  return (
    <dialog
      ref={openAsModal}
      aria-labelledby="problem-dialog-title"
      // 창이 닫힌 뒤에 실행된다(Esc 포함)
      onClose={(e) => !e.currentTarget.open && onClose()}
      // 창 밖의 어두운 곳을 누르면 닫는다
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-237 overflow-hidden rounded-[20px] border border-line bg-surface p-0 text-ink"
    >
      {/* 흰 바탕에 제목을 바로 두고, 그 아래에 상황·요구사항 탭과 글 */}
      <div className="flex max-h-[84dvh] flex-col">
        {/* 제목: 분야 칩, 기업, 제목, 닫기 */}
        <header className="flex flex-none items-start justify-between gap-4 px-5 pt-5 pb-4 md:px-8">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5">
              {detail.fieldNames.map((name) => (
                <FieldChip key={name} name={name} />
              ))}
            </div>
            <p className="mt-2.5 text-[13px] font-bold text-muted">{detail.companyName}</p>
            <h2
              id="problem-dialog-title"
              className="mt-0.5 text-[22px] leading-[1.3] font-extrabold tracking-[-0.035em] break-keep"
            >
              {detail.problemTitle}
            </h2>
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
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="flex-none cursor-pointer rounded-md p-1 text-muted outline-ink hover:text-ink focus-visible:outline-2"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>

        {/* 탭과 글. 글이 길면 이 안에서 스크롤한다 */}
        <article className="mx-4 mb-4 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-ink/5 md:mx-6 md:mb-6">
          <div
            role="tablist"
            aria-label="문제 내용"
            className="flex flex-none gap-7 border-b border-line bg-canvas px-5 md:px-8"
          >
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                id={`detail-tab-${id}`}
                type="button"
                role="tab"
                aria-controls={`detail-panel-${id}`}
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
          {TABS.map(({ id }) => (
            <div
              key={id}
              id={`detail-panel-${id}`}
              role="tabpanel"
              aria-labelledby={`detail-tab-${id}`}
              hidden={tab !== id}
              // 낮은 화면에서는 남은 높이까지 줄어들고, 키보드로도 포커스해 스크롤할 수 있다
              tabIndex={0}
              className="min-h-0 flex-1 overflow-y-auto px-5 py-6 md:px-8 md:py-7"
            >
              {texts[id] ? (
                <Markdown className="text-[15px] leading-[1.78] wrap-anywhere text-label">{texts[id]}</Markdown>
              ) : (
                <p className="text-sm text-muted">작성한 내용이 없어요.</p>
              )}
            </div>
          ))}
        </article>
      </div>
    </dialog>
  )
}
