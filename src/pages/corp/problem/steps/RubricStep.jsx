import { CircleCheck } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import MarkdownEditor from '../../../../components/ui/MarkdownEditor.jsx'
import CriteriaField from '../components/CriteriaField.jsx'
import CriteriaFlow from '../components/CriteriaFlow.jsx'
import { CRITERIA_SECTIONS } from '../utils/criteria.js'

// 문제 출제 2단계: 요구 사항과 평가 기준을 입력한다
// - form: 모든 단계의 입력값. 이 단계에서는 requirement, criteria만 쓴다
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ requirement: '...' })
// - onPrev: [← 이전]을 눌렀을 때 실행할 동작
// - onNext: [다음 →]을 눌렀을 때 실행할 동작
// - canNext: false면 [다음 →]을 막는다(3단계의 AI 추천에 필요한 상황·요구사항이 비었을 때)
// - saving: 저장 중이면 버튼을 막고, 글도 고칠 수 없게 한다
// - errorMessage: 저장에 실패했을 때 버튼 위에 보여 줄 문구
export default function RubricStep({ form, onChange, onPrev, onNext, canNext, saving, errorMessage }) {
  const { requirement, criteria } = form

  return (
    <>
      {/* 왼쪽 작성 영역. 길어지면 안에서 스크롤되고, 짧으면 흰 카드가 영역을 채운다 */}
      <section className="flex min-h-0 flex-col rounded-[26px] border border-line bg-surface p-3">
        <div className="min-h-0 flex-1 overflow-auto rounded-[20px] bg-canvas p-5.5">
          <div className="flex min-h-full flex-col rounded-[18px] border border-line bg-surface px-7.5 py-5.5">
            {/* 요구 사항: 마크다운으로 쓴다. 구직자에게는 서식이 적용돼서 보인다 */}
            <div className="flex flex-1 flex-col">
              <FieldLabel id="problem-requirement" title="요구 사항" text="참여자에게 보여요" tone="green" />
              <MarkdownEditor
                id="problem-requirement"
                value={requirement}
                onChange={(text) => onChange({ requirement: text })}
                readOnly={saving}
                placeholder="참여자가 풀이에 꼭 담아야 할 내용을 적어 주세요. 아래 평가 기준과 이어지게 쓰면 평가가 더 정확해져요."
                empty={{
                  icon: CircleCheck,
                  text: '아직 작성한 요구 사항이 없어요.\n참여자가 풀이에 꼭 담아야 할 내용을 적어 주세요.',
                }}
                className="mt-2.5 min-h-60 flex-1"
              />
            </div>

            {/* 평가 기준: 항목마다 제목을 고정하고 내용만 받는다 */}
            <div className="mt-5.5">
              <FieldLabel title="평가 기준" text="AI 평가에 쓰여요" tone="green" />
              <div className="flex flex-col gap-3">
                {CRITERIA_SECTIONS.map((section) => (
                  <CriteriaField
                    key={section.key}
                    section={section}
                    value={criteria[section.key]}
                    onChange={(text) => onChange({ criteria: { ...criteria, [section.key]: text } })}
                    readOnly={saving}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 오른쪽: 흐름 안내와 아래 버튼 */}
      <aside className="flex min-h-0 flex-col gap-3">
        <CriteriaFlow />

        {errorMessage && (
          <p role="alert" className="break-keep text-[13px] font-semibold text-error">
            {errorMessage}
          </p>
        )}

        <div className="flex gap-2">
          <Button onClick={onPrev} disabled={saving} variant="outline" className="flex-[0.8]">
            ← 이전
          </Button>
          <Button onClick={onNext} disabled={saving || !canNext} className="flex-[1.2]">
            {saving ? '저장 중...' : '다음 →'}
          </Button>
        </div>
      </aside>
    </>
  )
}
