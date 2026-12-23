import { Lock } from 'lucide-react'
import { useState } from 'react'
import Markdown from '../../../../components/ui/Markdown.jsx'

// 탭 목록. 어느 글을 보여 줄지 problem의 키로 정한다
const TABS = [
  { id: 'situation', label: '상황', key: 'situation' },
  { id: 'requirement', label: '요구사항', key: 'requirement' },
]

// 문제 상세의 본문 카드. 공개 문제는 상황·요구사항 탭을, 비공개 문제는 잠금 안내를 보여 준다. 제목은 위의 제목 카드, 출제 기업은 참여 칸 아래의 [기업 정보 보기]로 연다
export default function ProblemDetailBody({ problem }) {
  const { timeLimitMinutes } = problem

  // 지금 고른 탭의 id. 처음에는 '상황' 탭을 보여 준다
  const [tab, setTab] = useState('situation')

  // 제한 시간이 있으면 비공개 문제다. 본문은 참여해야 열린다
  const isPrivate = timeLimitMinutes != null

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
    // PC: 카드는 내용만큼 커지되 약 500px(제목 카드와 합쳐 약 700px)보다 작아지지 않고, 칸보다 길어지면 탭 안에서 스크롤한다
    <article className="min-w-0 overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-ink/5 lg:flex lg:max-h-full lg:min-h-125 lg:flex-col">
      {/* 비공개 문제는 탭 대신 안내를(PC에서는 카드가 늘어난 만큼 안내 상자도 같이 늘어난다) 보여 준다 */}
      {isPrivate ? (
        <div className="px-5 py-6 md:px-8 md:py-7 lg:flex lg:flex-1 lg:flex-col">
          <section
            aria-label="비공개 문제 안내"
            className="flex flex-col items-center justify-center rounded-2xl bg-canvas px-6 py-12 text-center lg:flex-1"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line">
              <Lock size={26} aria-hidden="true" />
            </span>
            <p className="mt-4 text-base font-extrabold">비공개 문제예요</p>
            <p className="mt-1.5 text-sm text-muted">
              참여하면 바로 타이머가 시작되고, 문제 상황과 요구사항이 공개돼요.
            </p>
          </section>
        </div>
      ) : (
        <>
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

          {/* 탭마다 내용 칸을 하나씩 만들고, 고른 탭의 칸만 보여 준다. 줄바꿈만 살린 일반 글이다(마크다운은 정해지면 적용) */}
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
        </>
      )}
    </article>
  )
}
