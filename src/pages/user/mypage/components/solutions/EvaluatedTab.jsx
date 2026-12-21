import { Check, CircleCheck, X } from 'lucide-react'
import Badge from '../../../../../components/ui/Badge.jsx'
import { PATH, submissionResultPath } from '../../../../../constants/paths.js'
import { toShortDateText } from '../../../../../utils/date.js'
import SolutionList from './SolutionList.jsx'
import SolutionRow from './SolutionRow.jsx'

// 평가 완료 탭에 보여 줄 상태
const STATUS = ['PASSED', 'FAILED']

// 풀이가 하나도 없을 때의 안내
const EMPTY = {
  title: '아직 평가가 끝난 풀이가 없어요',
  description: 'AI 1차 평가가 끝나면 결과와 피드백을\n여기에서 확인할 수 있어요.',
  to: PATH.PROBLEMS,
  linkText: '실무 문제 보러 가기',
}

// 평가 결과별 배지 모양
const RESULT = {
  PASSED: { label: '기업에 풀이 전달', icon: Check, className: 'bg-success-bg text-success-ink' },
  FAILED: { label: 'AI 1차 평가 탈락', icon: X, className: 'bg-error-bg text-error-ink' },
}

// 마이페이지 '평가 완료' 탭
export default function EvaluatedTab() {
  return <SolutionList title="평가 완료" status={STATUS} empty={EMPTY} renderRow={renderEvaluatedRow} />
}

// 풀이 한 건을 한 줄로 그린다
function renderEvaluatedRow({ submissionId, problemTitle, companyName, fieldNames, status, evaluatedAt }) {
  // 결과에 맞는 배지
  const result = RESULT[status]

  return (
    <SolutionRow
      key={submissionId}
      to={submissionResultPath(submissionId)}
      title={problemTitle}
      companyName={companyName}
      meta={
        evaluatedAt && (
          <span className="flex items-center gap-1.5">
            <CircleCheck aria-hidden="true" size={13} />
            {toShortDateText(new Date(evaluatedAt))} 평가 완료
          </span>
        )
      }
      fieldNames={fieldNames}
      actionText="결과 보기"
    >
      {/* 평가 결과 */}
      {result && (
        <Badge className={`items-center gap-1 ${result.className}`}>
          <result.icon aria-hidden="true" size={12} strokeWidth={3} />
          {result.label}
        </Badge>
      )}
    </SolutionRow>
  )
}
