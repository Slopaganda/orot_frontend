import { DIFFICULTIES, PRACTICE_FIELDS } from '../../../../../constants/practice.js'

// 칩의 첫 항목. value가 빈 글자면 거르지 않는다
const DIFFICULTY_OPTIONS = [{ label: '전체 난이도', value: '' }, ...DIFFICULTIES]
const PASSED_OPTIONS = [
  { label: '전체 결과', value: '' },
  { label: '통과', value: true },
  { label: '통과 못 함', value: false },
]
const FIELD_OPTIONS = [{ label: '전체 분야', value: '' }, ...PRACTICE_FIELDS.map(({ id, name }) => ({ label: name, value: id }))]

// 연습 기록 위의 거르기 칩. 첫 줄은 분야, 둘째 줄은 난이도와 통과 여부
export default function PracticeToolbar({
  difficulty,
  onDifficultyChange,
  passed,
  onPassedChange,
  fieldId,
  onFieldChange,
}) {
  return (
    <div className="flex flex-col gap-3">
      <ChipGroup label="분야" options={FIELD_OPTIONS} value={fieldId} onChange={onFieldChange} />
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        <ChipGroup label="난이도" options={DIFFICULTY_OPTIONS} value={difficulty} onChange={onDifficultyChange} />
        <ChipGroup label="통과 여부" options={PASSED_OPTIONS} value={passed} onChange={onPassedChange} />
      </div>
    </div>
  )
}

// 칩 묶음: 하나만 고른다
function ChipGroup({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-9 cursor-pointer rounded-lg border border-line bg-surface px-3.5 text-[13.5px] font-bold text-label aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
