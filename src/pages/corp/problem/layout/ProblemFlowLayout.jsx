import StepBar from '../../../../components/ui/StepBar.jsx'

// 단계 표시줄에 보이는 단계 이름
const STEPS = ['문제 작성', '요구 사항 · 평가 기준', '분야 · 태그 · 게시']

// 배경: 네 모서리에서 번지는 푸른 회색 그라데이션
const BACKDROP =
  'radial-gradient(1300px 900px at 0% 0%, #C9D9EE 0%, rgba(201,217,238,0) 70%), ' +
  'radial-gradient(1200px 850px at 100% 0%, #D6D8F0 0%, rgba(214,216,240,0) 68%), ' +
  'radial-gradient(1300px 900px at 100% 100%, #CFDCE9 0%, rgba(207,220,233,0) 68%), ' +
  'radial-gradient(1200px 850px at 0% 100%, #C8E2E6 0%, rgba(200,226,230,0) 68%), ' +
  '#F3F5F8'

// 문제 출제 단계들이 같이 쓰는 틀: 헤더 + 단계 표시 + 본문
// - step: 지금 몇 번째 단계인지. 단계 표시줄에서 이 번호의 단계만 진하게 보인다.
// - saveText: 헤더의 저장 상태 문구. 예) "마지막 저장 · 2026.12.09 (수) 01:24"
// - onClose: 헤더의 로고나 오른쪽 × 버튼을 눌렀을 때 실행할 동작. 출제 화면을 나갈 때 동작
export default function ProblemFlowLayout({ step, saveText, onClose, children }) {
  return (
    // 화면 높이에 고정(내용은 안에서 스크롤). 화면이 작아지면 스크롤이 생긴다
    <div
      className="flex h-screen min-h-[720px] min-w-[960px] flex-col font-sans text-ink"
      style={{ background: BACKDROP }}
    >
      {/* 헤더: 로고 · 제목 · 저장 상태와 나가기 버튼. 로고도 나가기와 같은 동작(바뀐 내용이 있으면 확인 창)이다 */}
      <header className="grid h-[68px] flex-none grid-cols-[1fr_auto_1fr] items-center px-[clamp(1rem,3vw,2rem)]">
        <button type="button" onClick={onClose} aria-label="OROT 홈으로 나가기" className="justify-self-start text-lg font-black tracking-tight">
          OROT
        </button>
        <h1 className="text-[17px] font-extrabold tracking-tight">실무 문제 출제</h1>
        <div className="flex items-center gap-3.5 justify-self-end">
          <span className="text-[12.5px] text-muted">{saveText}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="출제 나가기"
            className="flex h-10 w-10 items-center justify-center text-[26px]"
          >
            ×
          </button>
        </div>
      </header>

      {/* 단계 표시줄: 지금 단계(step)를 진하게 보여 준다 */}
      <StepBar steps={STEPS} current={step} label="출제 단계" />

      {/* 본문: 남은 높이를 차지한다. 왼쪽은 남는 폭, 오른쪽은 300px~26% */}
      <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(300px,26%)] gap-6 px-[clamp(1rem,3vw,2.5rem)] pb-6 pt-2">{children}</main>
    </div>
  )
}
