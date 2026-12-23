import { LogOut, Monitor } from 'lucide-react'
import StepBar from '../components/StepBar.jsx'

// 단계 표시줄에 보이는 단계 이름
const STEPS = ['문제 작성', '요구 사항 · 평가 기준', '분야 · 태그 · 게시']

// 문제 출제 단계들이 같이 쓰는 틀: 헤더 + 단계 표시 + 본문
// PC 전용이라 좁은 화면에서는 본문 대신 PC에서 작성해 달라는 안내를 보여 준다
// - step: 지금 몇 번째 단계인지. 단계 표시줄에서 이 번호의 단계만 진하게 보인다.
// - saveText: 헤더의 저장 상태 문구. 예) "마지막 저장 · 2026.12.09 01:24"
// - onClose: 헤더 오른쪽의 × 버튼을 눌렀을 때 실행할 동작. 출제 화면을 나갈 때 동작
export default function ProblemFlowLayout({ step, saveText, onClose, children }) {
  return (
    // 화면 높이에 고정(내용은 안에서 스크롤). PC에서 창이 낮으면 스크롤이 생긴다
    <div className="flex h-screen flex-col bg-corp-canvas font-sans text-ink lg:min-h-180">
      {/* 헤더: 제목 · 저장 상태와 나가기 버튼. 왼쪽은 제목을 가운데에 두려고 비워 둔다 */}
      <header className="grid h-17 flex-none grid-cols-[1fr_auto_1fr] items-center px-[clamp(1rem,3vw,2rem)]">
        <span aria-hidden="true" />
        <h1 className="text-[17px] font-extrabold tracking-tight">실무 문제 출제</h1>
        <div className="flex items-center gap-3.5 justify-self-end">
          <span className="text-[12.5px] text-muted">{saveText}</span>
          {/* 구직자 풀이 작성 화면의 나가기 버튼과 같은 모양 */}
          <button
            type="button"
            onClick={onClose}
            aria-label="출제 나가기"
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full pr-3.5 pl-3 text-sm font-bold text-label hover:bg-surface hover:text-ink"
          >
            <LogOut aria-hidden="true" size={16} strokeWidth={2.2} />
            나가기
          </button>
        </div>
      </header>

      {/* 좁은 화면 안내 */}
      <div className="flex flex-1 flex-col items-center justify-center break-keep px-6 text-center lg:hidden">
        <Monitor aria-hidden="true" size={44} strokeWidth={1.75} className="text-muted" />
        <h2 className="mt-4 text-lg font-extrabold tracking-tight">문제 출제는 PC에서 해 주세요</h2>
        <p className="mt-2 text-sm leading-6 text-muted">긴 글을 정확하게 작성할 수 있도록 넓은 화면을 권장해요.</p>
      </div>

      {/* 작성 화면. 좁은 화면에서는 숨기기만 해서, 창을 다시 넓히면 쓰던 내용이 그대로 있다 */}
      <div className="hidden min-h-0 flex-1 flex-col lg:flex">
        {/* 단계 표시줄: 지금 단계(step)를 진하게 보여 준다 */}
        <StepBar steps={STEPS} current={step} label="출제 단계" />

        {/* 본문: 남은 높이를 차지한다. 왼쪽과 오른쪽 폭은 75:25 */}
        <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-6 px-[clamp(1rem,3vw,2.5rem)] pb-6 pt-2">{children}</main>
      </div>
    </div>
  )
}
