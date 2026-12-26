import { Scale, Search } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import { CRITERIA_TYPE_LABEL } from '../../../../constants/practice.js'

// 평가 기준 종류별 알약 색과 아이콘. 구직자 연습 문제 화면(ProblemView)과 같다
const CRITERIA_TYPE = {
  FIND: { tone: 'blue', icon: Search },
  JUDGE: { tone: 'violet', icon: Scale },
}

// 평가 기준표 (읽기 전용). 항목 아래에 참여자에게 보이지 않는 정답 값과 채점 조건을 보여 준다
export default function CriteriaTable({ criteria }) {
  return (
    <table className="mt-2.5 w-full text-left text-[13.5px]">
      <thead className="border-b border-line bg-canvas text-[12.5px] whitespace-nowrap text-muted">
        <tr>
          <th className="px-3 py-2.5">구분</th>
          <th className="px-3 py-2.5">항목</th>
          <th className="px-3 py-2.5 text-right">배점</th>
        </tr>
      </thead>
      <tbody>
        {criteria.map((criterion) => (
          <tr key={criterion.practiceCriteriaId} className="border-b border-line align-top">
            <td className="px-3 py-3 whitespace-nowrap">
              <TypeBadge type={criterion.itemType} />
            </td>
            <td className="px-3 py-3 wrap-anywhere">
              <p>{criterion.item}</p>
              {criterion.expectedValue && <p className="mt-1 text-xs text-muted">정답 값: {criterion.expectedValue}</p>}
              {criterion.conditions && (
                <ul className="mt-1 list-disc pl-4 text-xs text-muted">
                  {criterion.conditions.map((condition) => (
                    <li key={condition}>{condition}</li>
                  ))}
                </ul>
              )}
            </td>
            <td className="px-3 py-3 text-right tabular-nums">{criterion.maxScore}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// 항목 종류 알약
function TypeBadge({ type }) {
  const { tone, icon: Icon } = CRITERIA_TYPE[type] ?? { tone: 'neutral' }

  return (
    <Badge tone={tone}>
      {Icon && <Icon aria-hidden="true" size={12} />}
      {CRITERIA_TYPE_LABEL[type] ?? type}
    </Badge>
  )
}
