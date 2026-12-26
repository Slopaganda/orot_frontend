import { ArrowRight } from 'lucide-react'
import HelperDuck from './HelperDuck.jsx'

// 챗봇 첫 화면. 오리와 시작 버튼 세 개를 보여 준다
export default function ChatHome({ chat }) {
  const starts = [
    { title: '이용 방법이 궁금해요', description: '제출, 비공개 문제, 포인트', onClick: chat.showGuide },
    { title: '풀 만한 문제 찾기', description: '하고 싶은 걸 말하면 골라 드려요', onClick: chat.showProblems },
    { title: '나에게 맞는 분야 상담', description: '질문 3개로 6개 분야 중에 찾아요', onClick: () => chat.startConsult() },
  ]

  return (
    <>
      <HelperDuck onAsk={(question) => (question ? chat.ask(question) : chat.startConsult())} />

      {/* 글자 사이의 빈 곳을 눌러도 뒤의 오리가 눌리도록 버튼 칸만 클릭을 받는다 */}
      <div className="pointer-events-none relative flex min-h-0 flex-1 flex-col px-4 pt-3.5 pb-2">
        <h2 className="mx-2 text-4xl leading-[1.22] font-extrabold tracking-[-0.045em]">
          무엇이
          <br />
          궁금해요?
        </h2>
        <p className="mx-2 mt-2.5 [@media(height<44rem)]:hidden text-[15px] leading-normal text-label">
          골라도 되고,
          <br />
          편하게 물어봐도 돼요.
        </p>

        <div className="pointer-events-auto mt-auto min-h-18 overflow-y-auto rounded-[22px] bg-surface shadow-lg ring-1 ring-ink/5">
          {starts.map(({ title, description, onClick }) => (
            <button
              key={title}
              type="button"
              onClick={onClick}
              className="flex min-h-18 w-full cursor-pointer items-center justify-between gap-3 border-b border-line px-5 py-3 text-left last:border-b-0 hover:bg-point-light focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-point"
            >
              <span>
                <span className="block text-base leading-snug font-bold tracking-tight">{title}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">{description}</span>
              </span>
              <ArrowRight aria-hidden="true" size={18} className="flex-none text-muted" />
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
