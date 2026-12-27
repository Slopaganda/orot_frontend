import { ArrowLeft, ArrowRight, Plus } from 'lucide-react'
import HelperDuck from './HelperDuck.jsx'

// 챗봇 첫 화면. 시작 버튼 네 개를 보여 주고, 메뉴(menu)를 열면 그 자리에 고를 질문을 보여 준다
// 크게 보기 페이지(large)에서는 오리가 왼쪽 칸에 있어 여기 두지 않는다
export default function ChatHome({ chat, menu, large, duckPaused, onDuckPausedChange }) {
  const starts = [
    {
      title: '이용 방법이 궁금해요',
      description: '제출, 비공개 문제, 포인트',
      onClick: () => chat.showMenu('guide'),
    },
    {
      title: '풀 만한 문제 찾기',
      description: '하고 싶은 걸 말하면 골라 드려요',
      onClick: () => chat.showMenu('problems'),
    },
    {
      title: '나에게 맞는 분야 상담',
      description: '질문 3개로 6개 분야 중에 찾아요',
      onClick: () => chat.startConsult(),
    },
    {
      title: '오늘 좀 지쳤어요',
      description: '힘든 마음, 편하게 털어놔요',
      onClick: () => chat.showMenu('comfort'),
    },
  ]
  const title = menu?.title ?? ['무엇이', '궁금해요?']
  const description = menu?.description ?? ['골라도 되고,', '편하게 물어봐도 돼요.']
  const rows = menu?.questions
    ? menu.questions.map((question) => ({ title: question, onClick: () => chat.ask(question, menu.purpose) }))
    : starts

  const back = (menu || chat.entries.length > 0) && (
    <div className="pointer-events-auto flex flex-none flex-wrap gap-x-4">
      {menu && (
        <button
          type="button"
          onClick={chat.showHome}
          className="mx-0.5 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-1.5 text-sm font-bold text-label hover:text-ink focus-visible:outline-2 focus-visible:outline-point"
        >
          <ArrowLeft aria-hidden="true" size={17} />처음으로
        </button>
      )}
      {chat.entries.length > 0 && (
        <button type="button" onClick={chat.continueConversation} className="min-h-11 cursor-pointer px-1.5 text-sm font-bold text-label hover:text-ink focus-visible:outline-2 focus-visible:outline-point">
          대화로 돌아가기
        </button>
      )}
      {!large && chat.entries.length > 0 && (
        <button type="button" onClick={chat.reset} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-1.5 text-sm font-bold text-label hover:text-ink focus-visible:outline-2 focus-visible:outline-point">
          <Plus size={16} aria-hidden="true" />새 대화
        </button>
      )}
    </div>
  )

  const list = (
    <div className="pointer-events-auto mt-auto min-h-18 overflow-y-auto rounded-[22px] bg-surface shadow-lg ring-1 ring-ink/5">
      {rows.map(({ title, description, onClick }) => (
        <button
          key={title}
          type="button"
          onClick={onClick}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 border-b border-line px-5 py-2 text-left last:border-b-0 hover:bg-point-light focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-point"
        >
          <span>
            <span className="block text-base leading-snug font-bold tracking-tight">{title}</span>
            {description && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{description}</span>}
          </span>
          <ArrowRight aria-hidden="true" size={18} className="flex-none text-muted" />
        </button>
      ))}
    </div>
  )

  if (large) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-6">
        <div className="m-auto w-full max-w-160">
          {back}
          <h2 className="mx-2 text-[44px] leading-tight font-extrabold tracking-[-0.045em]">{title.join(' ')}</h2>
          <p className="mx-2 mt-3 mb-7 text-[17px] leading-normal text-label">{description.join(' ')}</p>
          {list}
        </div>
      </div>
    )
  }

  return (
    <>
      <HelperDuck
        paused={duckPaused}
        onPausedChange={onDuckPausedChange}
        onAsk={(question, purpose) => (question ? chat.ask(question, purpose) : chat.startConsult())}
      />

      {/* 글자 사이의 빈 곳을 눌러도 뒤의 오리가 눌리도록 버튼 칸만 클릭을 받는다 */}
      <div className="pointer-events-none relative flex min-h-0 flex-1 flex-col px-4 pt-3.5 pb-2">
        {back}
        <h2 className="mx-2 text-4xl leading-[1.22] font-extrabold tracking-[-0.045em]">
          {title[0]}
          <br />
          {title[1]}
        </h2>
        <p className="mx-2 mt-2.5 text-[15px] leading-normal text-label [@media(height<44rem)]:hidden">
          {description[0]}
          <br />
          {description[1]}
        </p>
        {list}
      </div>
    </>
  )
}
