import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PenLine, Save } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { practiceProblemPath } from '../../../../constants/paths.js'
import { DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import { toFullDateText } from '../../../../utils/date.js'
import { currentMemberId, listDrafts } from '../../../../utils/practiceDraft.js'

// 좁은 화면에서 접지 않고 보여 줄 개수. 많으면 문제 받기가 멀어진다
const OPEN_COUNT = 3

// 풀던 문제 목록. 이 브라우저에 보관한 답안을 이어서 푼다(지우기는 풀이 화면에서). 없으면 문제를 받아 보라는 안내를 보여 준다
export default function DraftList() {
  const [ownerId] = useState(currentMemberId)
  const [drafts, setDrafts] = useState(() => listDrafts(ownerId))
  // 좁은 화면에서 접어 둔 문제를 펼쳤는지
  const [isExpanded, setIsExpanded] = useState(false)

  // 다른 탭에서 답안을 쓰거나 지우거나 로그아웃하면 목록을 다시 읽는다
  useEffect(() => {
    const refresh = () => setDrafts(listDrafts(ownerId))
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [ownerId])

  return (
    <section
      aria-labelledby="draft-list-title"
      className="rounded-[22px] bg-surface p-3 shadow-md ring-1 ring-ink/5 lg:flex lg:min-h-0 lg:flex-col"
    >
      {/* 흰 테두리 안에 회색 바탕을 두는 이중 테두리 */}
      <div className="rounded-[20px] bg-canvas p-5 lg:flex lg:min-h-0 lg:flex-col">
        <h2 id="draft-list-title" className="flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em]">
          <PenLine aria-hidden="true" size={20} />
          풀던 문제
        </h2>
        <p className="mt-1 text-[12.5px] break-keep text-muted">
          이 브라우저에 저장된 답안이에요. 로그아웃하거나 14일 동안 쓰지 않으면 지워져요.
        </p>

        {/* 회색 바탕 위에 흰 판으로 올린다. 풀던 문제가 없으면 안내를, PC에서 많으면 목록만 스크롤한다 */}
        {drafts.length === 0 ? (
          <div className="mt-3.5 rounded-2xl bg-surface px-5 py-12 text-center break-keep">
            <p className="text-[15.5px] font-extrabold">아직 풀던 문제가 없어요</p>
            <p className="mt-1.5 text-[13.5px] text-muted">분야와 난이도를 골라 첫 문제에 도전해 보세요.</p>
          </div>
        ) : (
          <ul className="mt-3.5 divide-y divide-line overflow-hidden rounded-2xl bg-surface scrollbar-card lg:min-h-0 lg:overflow-y-auto">
            {drafts.map((draft, index) => (
              <li
                key={draft.practiceProblemId}
                className={`flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 hover:bg-canvas xl:grid xl:grid-cols-[minmax(0,60fr)_minmax(0,20fr)_minmax(0,10fr)_minmax(max-content,10fr)] ${!isExpanded && index >= OPEN_COUNT ? 'max-lg:hidden' : ''}`}
              >
                {/* 제목, 저장 시각. 저장 시각은 마이페이지 임시 저장과 같은 모양 */}
                <div className="min-w-48 flex-1 xl:min-w-0">
                  <p className="truncate text-[15.5px] font-extrabold">{draft.title}</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 text-[13px] text-muted tabular-nums">
                    <span className="flex items-center gap-1.5">
                      <Save aria-hidden="true" size={13} />
                      {toFullDateText(new Date(draft.savedAt))} 마지막 저장
                    </span>
                  </p>
                </div>
                <span>
                  <FieldChip name={draft.fieldName} />
                </span>
                <span className="text-[14px] font-extrabold">{DIFFICULTY_LABEL[draft.difficulty]}</span>
                <Button
                  as={Link}
                  to={practiceProblemPath(draft.practiceProblemId)}
                  variant="outline"
                  size="sm"
                  className="xl:justify-self-end"
                >
                  이어서 풀기
                </Button>
              </li>
            ))}
          </ul>
        )}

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
      </div>
    </section>
  )
}
