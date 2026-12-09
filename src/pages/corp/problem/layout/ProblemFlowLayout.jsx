import { Link } from 'react-router-dom'
import StepBar from '../../../../components/ui/StepBar.jsx'

const STEPS = ['문제 작성', '요구사항 · 평가 기준', '분야 · 태그 · 게시']

// 배경: 네 모서리에서 번지는 푸른 회색 그라데이션. 디자인 원본보다 색을 진하게 해서 눈에 띄게 했다.
const BACKDROP =
  'radial-gradient(1300px 900px at 0% 0%, #C9D9EE 0%, rgba(201,217,238,0) 70%), ' +
  'radial-gradient(1200px 850px at 100% 0%, #D6D8F0 0%, rgba(214,216,240,0) 68%), ' +
  'radial-gradient(1300px 900px at 100% 100%, #CFDCE9 0%, rgba(207,220,233,0) 68%), ' +
  'radial-gradient(1200px 850px at 0% 100%, #C8E2E6 0%, rgba(200,226,230,0) 68%), ' +
  '#F3F5F8'

// 문제 출제 1~3단계가 같이 쓰는 틀: 헤더 + 단계 표시 + 본문(왼쪽 작성, 오른쪽 설정)
// - step: 지금 몇 단계인지(1~3). 단계 표시에서 그 단계를 진하게 한다
// - saveText: 헤더 오른쪽의 저장 상태 문구. 예) "저장 전", "마지막 저장 · 2026.12.09 (수) 01:24"
// - onClose: 헤더 오른쪽 × 버튼을 눌렀을 때 실행할 동작
// - children: 본문 자리에 들어갈 내용. 각 단계 페이지가 자기 화면을 넣는다
export default function ProblemFlowLayout({ step, saveText, onClose, children }) {
  return (
    // 바깥 틀: 화면 높이에 맞춰 고정하고 배경 그라데이션을 깐다. 내용이 길어도 틀은 늘어나지 않고 안에서 스크롤된다
    // 960px보다 좁아지면 가로 스크롤이 생기고, 720px보다 낮아지면 세로 스크롤이 생긴다
    <div
      className="flex h-screen min-h-[720px] min-w-[960px] flex-col font-sans text-ink"
      style={{ background: BACKDROP }}
    >
      {/* 헤더: 왼쪽 OROT(랜딩 링크), 가운데 제목, 오른쪽 저장 상태와 나가기 버튼 */}
      <header className="grid h-[68px] flex-none grid-cols-[1fr_auto_1fr] items-center px-[clamp(1rem,3vw,2rem)]">
        <Link to="/" className="justify-self-start text-lg font-black tracking-tight">
          OROT
        </Link>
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

      {/* 단계 표시: 지금 몇 단계인지 보여 준다 */}
      <StepBar steps={STEPS} current={step} label="출제 단계" />

      {/* 본문: 남은 높이를 모두 차지한다. 왼쪽은 남는 폭 전부, 오른쪽은 300px~26%. 각 페이지가 넘긴 children이 여기 들어간다 */}
      <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(300px,26%)] gap-6 px-[clamp(1rem,3vw,2.5rem)] pb-6 pt-2">{children}</main>
    </div>
  )
}
