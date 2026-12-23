import { Send } from 'lucide-react'
import { PATH, submissionResultPath } from '../../../../../constants/paths.js'
import { toFullDateText } from '../../../../../utils/date.js'
import CalendarText from './CalendarText.jsx'
import SolutionList from './SolutionList.jsx'
import SolutionRow from './SolutionRow.jsx'

// 평가 대기 탭에 보여 줄 상태
const STATUS = ['EVALUATING']

// 풀이가 하나도 없을 때의 안내
const EMPTY = {
  title: '지금 평가를 기다리는 풀이가 없어요',
  description: '제출한 문제의 모집이 마감되면\nAI가 1차 평가하는 동안 여기에 표시돼요.',
  to: `${PATH.MYPAGE}?tab=submitted`,
  linkText: '제출 완료 보러 가기',
}

// 마이페이지 '평가 대기' 탭
export default function WaitingTab() {
  return <SolutionList title="평가 대기" status={STATUS} empty={EMPTY} renderRow={renderWaitingRow} />
}

// 풀이 한 건을 한 줄로 그린다
function renderWaitingRow({ submissionId, problemTitle, companyName, fieldNames, deadlineAt, submittedAt }) {
  return (
    <SolutionRow
      key={submissionId}
      to={submissionResultPath(submissionId)}
      title={problemTitle}
      companyName={companyName}
      meta={
        submittedAt && (
          <span className="flex items-center gap-1.5">
            <Send aria-hidden="true" size={13} />
            {toFullDateText(new Date(submittedAt))} 제출
          </span>
        )
      }
      fieldNames={fieldNames}
      actionText="상세 보기"
    >
      {/* 평가가 시작된 시각(마감 시각) */}
      {deadlineAt && <CalendarText>{toFullDateText(new Date(deadlineAt))} 평가 시작</CalendarText>}
    </SolutionRow>
  )
}
