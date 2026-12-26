import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { DIFFICULTIES, DIFFICULTY_LABEL, PRACTICE_FIELDS } from '../../../../constants/practice.js'
import { useGeneratePracticeProblem, useLastPracticeGeneration } from '../../../../hooks/useAdmin.js'
import { errorMessage } from '../../../../utils/apiError.js'

// AI로 문제 만들기 버튼, 분야·난이도를 고르는 창, 진행 상태 안내
export default function PracticeGenerator() {
  const [open, setOpen] = useState(false)
  const [fieldId, setFieldId] = useState(null)
  const [difficulty, setDifficulty] = useState(null)
  const generate = useGeneratePracticeProblem()

  // 만드는 중에 다른 화면에 다녀와도 버튼이 잠겨 있도록 마지막 요청의 상태를 본다
  const last = useLastPracticeGeneration()
  const isPending = last?.status === 'pending'

  const handleGenerate = () => {
    generate.mutate({ fieldId, difficulty })
    setOpen(false)
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} disabled={isPending}>
        {isPending ? '만드는 중...' : 'AI로 문제 만들기'}
      </Button>

      {last && (
        <div role="status" className="w-full">
          <GenerationNotice generation={last} />
        </div>
      )}

      {open && (
        <ConfirmDialog
          id="practice-generate"
          title="AI로 문제를 만들까요?"
          description="몇 분에서 길게는 20분까지 걸려요. 만든 문제는 ‘확인 필요’로 저장되고 바로 공개되지 않아요."
          onCancel={() => setOpen(false)}
        >
          <fieldset>
            <legend className="mb-2 text-[13px] font-bold text-label">분야</legend>
            <div className="flex flex-wrap gap-2">
              {PRACTICE_FIELDS.map(({ id, name }) => (
                <FieldChip
                  key={id}
                  as="button"
                  name={name}
                  aria-pressed={fieldId === id}
                  onClick={() => setFieldId(id)}
                />
              ))}
            </div>
          </fieldset>
          <OptionGroup label="난이도" options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} />

          <Button className="mt-2" onClick={handleGenerate} disabled={!fieldId || !difficulty}>
            만들기
          </Button>
          <Button variant="text" onClick={() => setOpen(false)}>
            취소
          </Button>
        </ConfirmDialog>
      )}
    </>
  )
}

// 만드는 중·성공·실패 안내
function GenerationNotice({ generation }) {
  const { status, variables, data, error } = generation
  const fieldName = PRACTICE_FIELDS.find(({ id }) => id === variables.fieldId).name
  const target = `${fieldName} ${DIFFICULTY_LABEL[variables.difficulty]} 문제`

  if (status === 'pending') {
    return (
      <NoticeBox>
        {target}를 만들고 있어요. 길게는 20분까지 걸려요. 다른 관리자 화면을 봐도 되지만, 새로고침하면 결과 안내를 볼 수
        없어요.
      </NoticeBox>
    )
  }

  if (status === 'error') {
    // 응답이 없거나 중간에 끊기면 서버는 계속 만들고 있을 수 있다
    return (
      <NoticeBox tone="error">
        {errorMessage(
          error,
          '서버의 답을 받지 못했어요. 서버에서 계속 만들고 있을 수 있으니 20분쯤 뒤에 다시 시도해 주세요.',
        )}
      </NoticeBox>
    )
  }

  return (
    <NoticeBox tone="green">
      {target}를 ‘확인 필요’로 저장했어요. (문제 번호 {data.practiceProblemId})
      <br />
      {data.checkReason}
    </NoticeBox>
  )
}

// 하나만 고르는 버튼 묶음
function OptionGroup({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-bold text-label">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={option.value === value ? 'primary' : 'outline'}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </fieldset>
  )
}
