import { Globe, Lock, Save } from 'lucide-react'
import { PATH, submissionResultPath, submissionSolvePath } from '../../../../../constants/paths.js'
import { toDeadlineText, toFullDateText } from '../../../../../utils/date.js'
import SolutionList from './SolutionList.jsx'
import SolutionRow from './SolutionRow.jsx'

// 임시 저장 탭에 보여 줄 상태
const STATUS = ['DRAFT']

// 풀이가 하나도 없을 때의 안내
const EMPTY = {
  title: '임시 저장한 풀이가 없어요',
  description: '실무 문제를 풀다가 저장하면 여기에 모여요.',
  to: PATH.PROBLEMS,
  linkText: '실무 문제 보러 가기',
}

// 마이페이지 '임시 저장' 탭
export default function DraftTab() {
  return <SolutionList title="임시 저장" status={STATUS} empty={EMPTY} renderRow={renderDraftRow} />
}

// 풀이 한 건을 한 줄로 그린다
function renderDraftRow({
  submissionId,
  problemTitle,
  companyName,
  fieldNames,
  status,
  expired,
  deadlineAt,
  lastSavedAt,
  isPublic,
}) {
  // 마감이 지난 풀이는 이어 쓸 수 없어서 결과 화면으로 보낸다
  const closed = expired || status === 'EXPIRED'

  return (
    <SolutionRow
      key={submissionId}
      to={closed ? submissionResultPath(submissionId) : submissionSolvePath(submissionId)}
      title={problemTitle}
      companyName={companyName}
      // 마지막 저장 시각은 서버가 줄 때만 보여 준다
      meta={
        lastSavedAt && (
          <span className="flex items-center gap-1.5">
            <Save aria-hidden="true" size={13} />
            {toFullDateText(new Date(lastSavedAt))} 저장
          </span>
        )
      }
      fieldNames={fieldNames}
      actionText={closed ? '상세 보기' : '이어 쓰기'}
    >
      {/* 마감 시각. 마감이 지나도 같은 모양으로 보여 준다 */}
      {deadlineAt && <Deadline value={deadlineAt} isPublic={isPublic} />}
    </SolutionRow>
  )
}

// 마감 시각과 공개 여부 표시. 비공개는 자물쇠와 주황 글씨, 공개는 지구본과 기본 글씨
function Deadline({ value, isPublic }) {
  // 비공개인지. 값이 없을 때는 비공개로 보지 않는다
  const isPrivate = isPublic === false

  // 공개 여부에 맞는 아이콘
  const Icon = isPrivate ? Lock : Globe

  return (
    <span className={`flex items-center gap-2.5 ${isPrivate ? 'text-rust-ink' : ''}`}>
      {/* 공개 여부 아이콘 */}
      {typeof isPublic === 'boolean' && (
        <span
          role="img"
          aria-label={isPrivate ? '비공개' : '공개'}
          className={`flex size-7 flex-none items-center justify-center rounded-full border ${isPrivate ? 'border-rust-line bg-rust-bg' : 'border-line bg-canvas text-muted'}`}
        >
          <Icon aria-hidden="true" size={13} />
        </span>
      )}
      {toDeadlineText(new Date(value))}
    </span>
  )
}
