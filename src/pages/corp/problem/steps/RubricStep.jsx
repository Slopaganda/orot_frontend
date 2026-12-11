import { CircleCheck, ListChecks } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import EditorFrame from '../../../../components/ui/EditorFrame.jsx'
import CriteriaFlow from '../components/CriteriaFlow.jsx'

// [가이드로 시작하기]를 누르면 평가 기준 칸에 채워지는 틀
const CRITERIA_GUIDE = `통과하려면 꼭 포함돼야 해요
-

이런 내용이 있으면 탈락이에요
-

애매할 땐 이렇게 봐 주세요
- `

// 문제 출제 2단계: 요구 사항과 평가 기준을 입력한다
// - form: 모든 단계의 입력값. 이 단계에서는 requirement, criteria만 쓴다
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ criteria: '...' })
// - onPrev: [← 이전]을 눌렀을 때 실행할 동작
// - onSave: [임시저장]을 눌렀을 때 실행할 동작
// - canSave: false면 [임시저장]을 막는다(제목이 비어 있을 때)
// - saving: 저장 중이면 [임시저장]을 막는다
// - errorMessage: 저장에 실패했을 때 버튼 위에 보여 줄 문구
export default function RubricStep({ form, onChange, onPrev, onSave, canSave, saving, errorMessage }) {
  const { requirement, criteria } = form

  return (
    <>
      {/* 왼쪽 작성 영역. 길어지면 안에서 스크롤되고, 짧으면 흰 카드가 영역을 채운다 */}
      <section className="flex min-h-0 flex-col rounded-[26px] border border-line bg-surface p-3">
        <div className="min-h-0 flex-1 overflow-auto rounded-[20px] bg-canvas p-5.5">
          <div className="flex min-h-full flex-col rounded-[18px] border border-line bg-surface px-7.5 py-5.5">
            {/* 요구 사항: 마크다운 편집기를 정하기 전까지 일반 입력칸 */}
            <FieldLabel id="problem-requirement" title="요구 사항" text="참여자에게 보여요" tone="success" />
            <EditorFrame
              id="problem-requirement"
              value={requirement}
              onChange={(text) => onChange({ requirement: text })}
              placeholder="참여자가 풀이에 꼭 담아야 할 내용을 적어 주세요. 아래 평가 기준과 이어지게 쓰면 평가가 더 정확해져요."
              empty={{
                icon: CircleCheck,
                text: '아직 작성한 요구 사항이 없어요.\n참여자가 풀이에 꼭 담아야 할 내용을 적어 주세요.',
              }}
              className="min-h-60 flex-1"
            />

            {/* 평가 기준: 남는 높이를 요구 사항 칸과 반씩 나눈다 */}
            <div className="mt-5.5 flex flex-1 flex-col">
              <FieldLabel id="problem-criteria" title="평가 기준" text="참여자에게 안 보여요" />
              {/* 도구 줄의 가이드 버튼은 비어 있을 때만 눌린다(쓴 내용이 지워지지 않게) */}
              <EditorFrame
                id="problem-criteria"
                value={criteria}
                onChange={(text) => onChange({ criteria: text })}
                placeholder="어떤 풀이를 받아 보고 싶은지 적어 주세요."
                empty={{
                  icon: ListChecks,
                  text: '아직 작성한 평가 기준이 없어요.\n어떤 풀이를 받아 보고 싶은지 적어 주세요.',
                }}
                className="mt-2.5 min-h-60 flex-1"
                toolbar={
                  <>
                    <span className="text-[12.5px] text-muted">무엇부터 써야 할지 모르겠다면</span>
                    <Button
                      onClick={() => onChange({ criteria: CRITERIA_GUIDE })}
                      disabled={criteria.length > 0}
                      variant="outline"
                      size="sm"
                    >
                      가이드로 시작하기
                    </Button>
                  </>
                }
              />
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

        {/* 이 단계에는 제목 칸이 없어, [임시저장]이 눌리지 않는 이유를 알려 준다 */}
        {!canSave && (
          <p className="break-keep text-[13px] font-semibold text-muted">1단계에서 문제 제목을 입력하면 저장할 수 있어요.</p>
        )}

        {/* 위에는 저장, 아래에는 이동. 3단계가 아직 없어 [다음 →]은 눌리지 않는다 */}
        <Button onClick={onSave} disabled={!canSave || saving} variant="outline">
          {saving ? '저장 중...' : '임시저장'}
        </Button>
        <div className="flex gap-2">
          <Button onClick={onPrev} variant="outline" className="flex-[0.8]">
            ← 이전
          </Button>
          <Button disabled className="flex-[1.2]">
            다음 →
          </Button>
        </div>
      </aside>
    </>
  )
}
