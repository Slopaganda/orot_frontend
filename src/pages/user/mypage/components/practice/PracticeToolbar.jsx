import { PRACTICE_FIELDS } from '../../../../../constants/practice.js'

// 분야 칩의 첫 항목. value가 빈 글자면 거르지 않는다
const FIELD_OPTIONS = [
  { label: '전체', value: '' },
  ...PRACTICE_FIELDS.map(({ id, name }) => ({ label: name, value: id })),
]

// 통과 여부 탭 오른쪽의 분야 칩. 크기는 실무 풀이 목록과 같고, 탭과 한 줄에 놓이다가 좁으면 아랫줄로 내려간다
export default function PracticeToolbar({ fieldId, onFieldChange }) {
  return <ChipGroup label="분야" options={FIELD_OPTIONS} value={fieldId} onChange={onFieldChange} />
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
