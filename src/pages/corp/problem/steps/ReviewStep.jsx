import { Sparkles } from 'lucide-react'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import FieldPicker from '../components/FieldPicker.jsx'
import TagInput from '../components/TagInput.jsx'

// 문제 출제 3단계: 분야와 기술 태그를 정한다
// - form: 모든 단계의 입력값. 이 단계에서는 fields, tags만 쓴다
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ tags: ['Java'] })
// - onPrev: [← 이전]을 눌렀을 때 실행할 동작
// - onSave: [임시저장]을 눌렀을 때 실행할 동작
// - onPublish: [게시하기]를 눌렀을 때 실행할 동작
export default function ReviewStep({ form, onChange, onPrev, onSave, onPublish }) {
  // 분야를 하나 이상 골라야 게시할 수 있다
  const canPublish = form.fields.length > 0

  return (
    <>
      {/* 왼쪽 작성 영역. 길어지면 안에서 스크롤되고, 짧으면 흰 카드가 영역을 채운다 */}
      <section className="flex min-h-0 flex-col rounded-[26px] border border-line bg-surface p-3">
        <div className="min-h-0 flex-1 overflow-auto rounded-[20px] bg-canvas p-[22px]">
          <div className="flex min-h-full flex-col rounded-[18px] border border-line bg-surface px-[34px] py-[30px]">
            {/* 머리말 */}
            <h2 className="text-[26px] font-extrabold leading-[1.35] tracking-tight">문제의 분야와 기술 태그를 정해 주세요</h2>

            {/* 한 줄 요약 자리: AI가 하는 일이라 포인트 파랑으로 구분한다. 연결되면 여기에 요약이 들어간다 */}
            <div className="mt-[22px] rounded-[18px] border border-point-line bg-point-light p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-point-line bg-surface text-point">
                  <Sparkles aria-hidden="true" size={18} />
                </span>
                <span className="text-[13px] font-extrabold text-point">한 줄 요약</span>
                <span className="rounded-full border border-point-line bg-surface px-2 py-0.5 text-[11.5px] font-extrabold text-point">준비 중</span>
              </div>
              <p className="mt-3 text-[17px] font-semibold leading-[1.65] tracking-tight text-point/70">
                이후 AI가 문제를 읽고 한 줄로 요약해 드릴 예정이에요.
                <br />
                지금은 분야와 태그를 직접 정해 주세요.
              </p>
            </div>

            <hr className="my-6 border-line" />

            {/* 분야: 여러 개 고를 수 있다 */}
            <FieldLabel title="분야" text="여러 개 고를 수 있어요" tone="success" />
            <div>
              <FieldPicker value={form.fields} onChange={(fields) => onChange({ fields })} />
            </div>

            {/* 기술 태그: 선택 사항 */}
            <div className="mt-[26px]">
              <FieldLabel id="problem-tags" title="기술 태그" text="최대 10개 추가할 수 있어요" tone="success" />
            </div>
            <div>
              <TagInput id="problem-tags" value={form.tags} onChange={(tags) => onChange({ tags })} />
            </div>
          </div>
        </div>
      </section>

      {/* 오른쪽: 아직 정하지 않아 빈 카드로 자리만 잡아 둔다. 아래에 버튼만 있다 */}
      <aside className="flex min-h-0 flex-col gap-3">
        <div className="min-h-0 flex-1 rounded-[20px] border border-line bg-surface" />

        {/* [게시하기]는 분야를 고른 뒤에만 눌린다 */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onPublish}
            disabled={!canPublish}
            className="min-h-[54px] rounded-[14px] border border-ink bg-ink text-[15px] font-bold text-surface disabled:opacity-40"
          >
            게시하기
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onPrev}
              className="min-h-11 flex-1 rounded-[10px] border border-line bg-surface text-[14.5px] font-bold"
            >
              ← 이전
            </button>
            <button
              type="button"
              onClick={onSave}
              className="min-h-11 flex-1 rounded-[10px] border border-line bg-surface text-[14.5px] font-bold"
            >
              임시저장
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
