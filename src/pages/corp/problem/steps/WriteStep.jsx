import { FileQuestion } from 'lucide-react'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import EditorFrame from '../../../../components/ui/EditorFrame.jsx'
import PublishSettings from '../components/PublishSettings.jsx'

// 문제 출제 1단계: 제목, 문제 상황, 게시 설정을 입력한다
// - form: 모든 단계의 입력값. 이 단계에서는 title, situation, settings만 쓴다
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ title: '새 제목' })
// - onSettingsChange: 게시 설정 중 바뀐 항목만 넘겨 부른다. 예) onSettingsChange({ timeLimit: 70 })
// - onNext: [다음 →] 버튼을 눌렀을 때 실행할 동작
// - onSave: [임시저장]을 눌렀을 때 실행할 동작
// - canSave: 저장할 수 있는지(제목이 있는지). 부모가 정해 넘기고, false면 [임시저장]을 막는다
// - saving: 저장 요청을 보내는 중인지
// - errorMessage: 저장에 실패했을 때 보여 줄 문구
export default function WriteStep({ form, onChange, onSettingsChange, onNext, onSave, canSave, saving, errorMessage }) {
  return (
    <>
      {/* 왼쪽 작성 영역. 크기는 고정이고, 글이 길어지면 입력칸 안에서 스크롤된다 */}
      <section className="flex min-h-0 flex-col rounded-[26px] border border-line bg-surface p-3">
        <div className="flex min-h-0 flex-1 flex-col rounded-[20px] bg-canvas p-5.5">
          <div className="flex min-h-0 flex-1 flex-col rounded-[18px] border border-line bg-surface px-7.5 py-5.5">
            {/* 제목: 필수 입력(비어 있으면 다음 단계로 못 간다). 서버 제한에 맞춰 최대 200자 */}
            <FieldLabel id="problem-title" title="문제 제목" text="제목은 필수 입력이에요" tone="rust" />
            <input
              id="problem-title"
              value={form.title}
              onChange={(e) => onChange({ title: e.target.value })}
              maxLength={200}
              placeholder="문제 제목을 입력해 주세요"
              className="peer bg-transparent text-[22px] font-extrabold tracking-tight outline-none"
            />

            {/* 제목에 커서가 있으면 구분선이 진해진다 */}
            <hr className="my-4 border-line transition-colors peer-focus:border-ink" />

            {/* 문제 상황: 마크다운 편집기를 정하기 전까지 일반 입력칸 */}
            <FieldLabel id="problem-situation" title="문제 상황" />
            <EditorFrame
              id="problem-situation"
              value={form.situation}
              onChange={(text) => onChange({ situation: text })}
              placeholder="어떤 서비스에서, 무엇이, 얼마나 생겼는지 적어 주세요. 응답 시간·데이터 양 같은 숫자가 있으면 좋아요."
              empty={{
                icon: FileQuestion,
                text: '아직 작성한 문제 상황이 없어요.\n실무에서 있었던 일이나 마주할 만한 상황을 문제로 만들어 주세요.',
              }}
              className="min-h-60 flex-1"
            />
          </div>
        </div>
      </section>

      {/* 오른쪽 게시 설정 패널 */}
      <PublishSettings
        value={form.settings}
        onChange={onSettingsChange}
        onNext={onNext}
        onSave={onSave}
        canSubmit={canSave}
        saving={saving}
        errorMessage={errorMessage}
      />
    </>
  )
}
