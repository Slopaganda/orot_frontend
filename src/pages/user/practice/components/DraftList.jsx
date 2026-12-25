import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { practiceProblemPath } from '../../../../constants/paths.js'
import { DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import { currentMemberId, listDrafts, removeDraft } from '../../../../utils/practiceDraft.js'
import { formatDateTime, formatNumber } from '../utils/practiceFormat.js'
import { SECONDARY_BUTTON } from '../utils/practiceStyle.js'

// 좁은 화면에서 접지 않고 보여 줄 개수. 많으면 아래의 [문제 받기]가 멀어진다
const OPEN_COUNT = 3

// 풀던 문제 목록. 이 브라우저에 보관한 답안을 이어서 풀거나 지운다. 없으면 아무것도 그리지 않는다
export default function DraftList() {
  const [ownerId] = useState(currentMemberId)
  const [drafts, setDrafts] = useState(() => listDrafts(ownerId))
  // 좁은 화면에서 접어 둔 문제를 펼쳤는지
  const [isExpanded, setIsExpanded] = useState(false)
  // 지울지 묻고 있는 초안. 없으면 null
  const [removing, setRemoving] = useState(null)

  // 다른 탭에서 답안을 쓰거나 지우거나 로그아웃하면 목록을 다시 읽는다
  useEffect(() => {
    const refresh = () => setDrafts(listDrafts(ownerId))
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [ownerId])

  if (drafts.length === 0) return null

  const handleRemove = () => {
    removeDraft(ownerId, removing.practiceProblemId)
    setDrafts(listDrafts(ownerId))
    setRemoving(null)
  }

  return (
    <section
      aria-labelledby="draft-list-title"
      className="mt-6 rounded-2xl border border-line bg-surface p-6 lg:flex lg:min-h-0 lg:flex-col short:p-5"
    >
      <h2 id="draft-list-title" className="text-base font-bold">
        풀던 문제
      </h2>
      <p className="mt-1 text-[12.5px] break-keep text-muted">
        이 브라우저에 저장된 답안이에요. 로그아웃하거나 14일 동안 쓰지 않으면 지워져요.
      </p>

      {/* PC에서 많으면 이 목록만 스크롤하고, 좁은 화면에서는 최근 3개만 보여 준다 */}
      <ul className="mt-3 flex flex-col divide-y divide-line scrollbar-card lg:min-h-0 lg:overflow-y-auto short:mt-1.5">
        {drafts.map((draft, index) => (
          <li
            key={draft.practiceProblemId}
            className={`flex flex-col gap-3 py-4 last:pb-0 sm:flex-row sm:items-center ${!isExpanded && index >= OPEN_COUNT ? 'max-lg:hidden' : ''}`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <FieldChip name={draft.fieldName} />
                <span className="text-[12.5px] font-semibold text-muted">{DIFFICULTY_LABEL[draft.difficulty]}</span>
              </div>
              <p className="mt-2 text-[14.5px] leading-6 font-bold break-keep">{draft.title}</p>
              <p className="mt-0.5 text-[12.5px] text-muted">
                {draft.content ? `${formatNumber(draft.content.length)}자 씀` : '아직 쓰지 않음'} · {formatDateTime(draft.savedAt)}
              </p>
            </div>
            <div className="flex flex-none items-center gap-1">
              <Link to={practiceProblemPath(draft.practiceProblemId)} className={`${SECONDARY_BUTTON} max-sm:flex-1`}>
                이어서 풀기
              </Link>
              <button
                type="button"
                aria-label={`${draft.title} 답안 지우기`}
                onClick={() => setRemoving(draft)}
                className="grid size-11 cursor-pointer place-items-center rounded-full text-muted hover:text-ink"
              >
                <Trash2 aria-hidden="true" size={18} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {drafts.length > OPEN_COUNT && (
        <Button
          variant="outline"
          size="sm"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-3 w-full lg:hidden"
        >
          {isExpanded ? '접기' : `풀던 문제 ${drafts.length - OPEN_COUNT}개 더 보기`}
        </Button>
      )}

      {removing && (
        <ConfirmDialog
          id="draft-remove-dialog"
          title="쓰던 답안을 지울까요?"
          description={`'${removing.title}'\n지운 답안은 되돌릴 수 없어요.`}
          onCancel={() => setRemoving(null)}
        >
          <Button variant="danger" onClick={handleRemove}>
            지우기
          </Button>
          <Button variant="outline" onClick={() => setRemoving(null)}>
            그대로 두기
          </Button>
        </ConfirmDialog>
      )}
    </section>
  )
}
