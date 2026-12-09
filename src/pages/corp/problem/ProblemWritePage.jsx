import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProblemFlowLayout from './layout/ProblemFlowLayout.jsx'
import PublishSettings from './components/PublishSettings.jsx'

// 실무 문제 출제 1단계: 제목, 문제 상황, 게시 설정을 입력한다
// 입력값은 이 페이지가 관리하고, 아래 컴포넌트들은 받아서 보여 주거나 수정만 한다
export default function ProblemWritePage() {
  const navigate = useNavigate()

  // 문제 제목 (왼쪽 입력칸)
  const [title, setTitle] = useState('')

  // 문제 상황 본문 (왼쪽 큰 입력칸)
  const [situation, setSituation] = useState('')

  // 게시 설정 (오른쪽 패널): 공개 방식, 제한 시간(분), 마감일, 마감 시각
  const [settings, setSettings] = useState({
    visibility: 'public',
    timeLimit: 60,
    deadlineDate: '',
    deadlineTime: '18:00',
  })

  // 설정 중 바뀐 항목만 받아 기존 값에 합친다.
  const changeSettings = (patch) => setSettings((prev) => ({ ...prev, ...patch }))

  // 서버에서 제목은 임시저장에도 필수라서 비어 있으면 저장하지 못하게 한다
  const hasTitle = title.trim().length > 0

  // [임시저장] 버튼 (api 연결)
  const handleSave = () => {}

  // [다음] 버튼 (api 연결)
  const handleNext = () => {}

  return (
    <ProblemFlowLayout step={1} saveText="저장 전" onClose={() => navigate(-1)}>
      {/* 영역 크기는 고정이다. 문제 상황이 길어지면 입력칸 안에서 스크롤된다 */}
      <section className="flex min-h-0 flex-col rounded-[26px] border border-line bg-surface p-3">
        <div className="flex min-h-0 flex-1 flex-col rounded-[20px] bg-canvas p-[22px]">
          <div className="flex min-h-0 flex-1 flex-col rounded-[18px] border border-line bg-surface px-[30px] py-[22px]">
            {/* 제목 입력칸: 서버 제한에 맞춰 최대 200자까지만 쓸 수 있다 */}
            <label htmlFor="problem-title" className="mb-2.5 text-base font-bold">
              문제 제목
            </label>
            <input
              id="problem-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              placeholder="문제 제목을 입력해 주세요"
              className="bg-transparent text-[22px] font-extrabold tracking-tight outline-none"
            />

            <hr className="my-4 border-line" />

            {/* 마크다운 편집기를 정하기 전까지 일반 입력칸을 쓴다 */}
            <label htmlFor="problem-situation" className="mb-2.5 text-base font-bold">
              문제 상황
            </label>
            <textarea
              id="problem-situation"
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="어떤 서비스에서, 무엇이, 얼마나 생겼는지 적어 주세요. 응답 시간·데이터 양 같은 숫자가 있으면 좋아요."
              className="min-h-[270px] flex-1 resize-none rounded-2xl border border-line p-4 text-sm leading-7 outline-none focus:ring-1 focus:ring-ink"
            />
          </div>
        </div>
      </section>

      {/* 오른쪽 게시 설정 패널. 제목이 있어야 저장·다음 버튼이 눌린다 */}
      <PublishSettings
        value={settings}
        onChange={changeSettings}
        onSave={handleSave}
        onNext={handleNext}
        canSubmit={hasTitle}
      />
    </ProblemFlowLayout>
  )
}
