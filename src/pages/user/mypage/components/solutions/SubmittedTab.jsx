import { Send } from 'lucide-react'
import { PATH, submissionResultPath } from '../../../../../constants/paths.js'
import { toFullDateText } from '../../../../../utils/date.js'
import CalendarText from './CalendarText.jsx'
import SolutionList from './SolutionList.jsx'
import SolutionRow from './SolutionRow.jsx'

// 제출 완료 탭에 보여 줄 상태
const STATUS = ['SUBMITTED']

// 풀이가 하나도 없을 때의 안내
const EMPTY = {
  title: '아직 제출한 풀이가 없어요',
  description: '임시 저장한 풀이를 제출하면 여기에 모여요.\n마감이 지나면 AI 1차 평가가 시작돼요.',
  to: `${PATH.MYPAGE}?tab=draft`,
  linkText: '임시 저장 보러 가기',
}

// 마이페이지 '제출 완료' 탭
export default function SubmittedTab() {
  return <SolutionList title="제출 완료" status={STATUS} empty={EMPTY} renderRow={renderSubmittedRow} />
}

// 풀이 한 건을 한 줄로 그린다
function renderSubmittedRow({ submissionId, problemTitle, companyName, fieldNames, deadlineAt, submittedAt }) {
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
      {/* 평가가 시작되는 시각(마감 시각) */}
      {deadlineAt && <CalendarText>{toFullDateText(new Date(deadlineAt))} 이후 평가</CalendarText>}
    </SolutionRow>
  )
}
