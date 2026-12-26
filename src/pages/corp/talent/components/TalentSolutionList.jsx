import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import FilterChips from './FilterChips.jsx'

// 왼쪽의 통과한 풀이 목록. 연습 풀이와 공개 실무 풀이를 나눠 보여 준다
// - fields: 이 인재가 통과한 분야들, field: 그중 고른 분야. 전체면 없다
export default function TalentSolutionList({
  fields,
  field,
  practices,
  submissions,
  selected,
  onFieldChange,
  onSelect,
}) {
  // 분야 칩. value가 빈 글자면 거르지 않는다
  const fieldOptions = [
    { value: '', label: '전체' },
    ...fields.map(({ id, name }) => ({ value: String(id), label: name })),
  ]

  return (
    // 좁은 화면에서는 목록이 길면 이 칸 안에서 스크롤해서, 고른 풀이가 바로 아래에 보인다
    <nav
      aria-label="통과한 풀이"
      className="max-h-80 overflow-y-auto rounded-3xl border border-gray-line bg-surface p-3 scrollbar-card lg:max-h-full lg:self-start"
    >
      {/* 통과한 분야가 하나뿐이면 고를 것이 없어 두지 않는다 */}
      {fields.length > 1 && (
        <div className="px-1 pt-1 pb-3">
          <FilterChips
            label="분야"
            options={fieldOptions}
            value={field ? String(field.id) : ''}
            onChange={onFieldChange}
          />
        </div>
      )}
      <Group
        title="연습 풀이"
        items={practices}
        emptyText={field ? '이 분야에는 연습 풀이가 없어요' : '통과한 연습 풀이가 없어요'}
        selected={selected}
        onSelect={onSelect}
      />
      <div className="mt-3 border-t border-line pt-3">
        <Group
          title="공개 실무 풀이"
          description="마감된 문제의 통과한 풀이만 보여요"
          items={submissions}
          emptyText={field ? '이 분야에는 공개 실무 풀이가 없어요' : '통과한 공개 실무 풀이가 없어요'}
          selected={selected}
          onSelect={onSelect}
        />
      </div>
    </nav>
  )
}

// 종류별 묶음
function Group({ title, description, items, emptyText, selected, onSelect }) {
  return (
    <>
      <h2 className="px-2 pt-1 text-sm font-extrabold">
        {title} <span className="text-muted tabular-nums">{items.length}</span>
      </h2>
      {description && <p className="px-2 pt-0.5 text-[13px] text-muted">{description}</p>}
      {items.length === 0 && <p className="px-2 py-3 text-[13px] text-muted">{emptyText}</p>}
      <ul className="mt-2 flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.solutionId}>
            <button
              type="button"
              aria-current={item === selected ? 'true' : undefined}
              onClick={() => onSelect(item)}
              className="w-full cursor-pointer rounded-2xl px-3.5 py-3 text-left hover:bg-corp-canvas aria-[current=true]:bg-corp-canvas"
            >
              {/* 긴 제목은 한 줄에서 줄인다. 마우스를 올리면 전체가 보인다 */}
              <b title={item.title} className="block truncate text-[14.5px] leading-snug font-bold">
                {item.title}
              </b>
              {/* 분야 칩. 연습은 난이도와 점수, 실무는 통과 표시 */}
              <span className="mt-1.5 flex items-center justify-between gap-2 text-[13px] text-label tabular-nums">
                <span className="flex flex-wrap items-center gap-1.5">
                  {item.fieldNames.map((name) => (
                    <FieldChip key={name} name={name} />
                  ))}
                  {DIFFICULTY_LABEL[item.difficulty]}
                </span>
                <b className="flex-none text-ink">
                  {item.solutionType === 'PRACTICE' ? `${item.totalScore}점` : '통과'}
                </b>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
