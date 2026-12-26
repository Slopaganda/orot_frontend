import { toFullDateText } from '../../../../utils/date.js'
import ContactTag from './ContactTag.jsx'
import FavoriteButton from './FavoriteButton.jsx'

// 왼쪽의 통과 답안 목록. 참여자는 익명 번호로만 보여 준다. 별을 누르면 관심 풀이에 담기고, 한 번 더 누르면 빠진다
export default function PassedAnswerList({ answers, selectedId, onSelect, onToggleFavorite, favoritePending }) {
  return (
    <nav
      aria-label="통과 답안"
      className="rounded-3xl border border-gray-line bg-surface p-3 lg:flex lg:min-h-0 lg:flex-col"
    >
      <h2 className="px-2 pt-1 pb-2 text-sm font-extrabold">통과 답안 {answers.length}</h2>
      <ul className="flex flex-col gap-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {answers.map((answer) => (
          <li
            key={answer.submissionId}
            className={`flex items-center rounded-2xl pr-1.5 hover:bg-corp-canvas ${answer.submissionId === selectedId ? 'bg-corp-canvas' : ''}`}
          >
            <button
              type="button"
              aria-current={answer.submissionId === selectedId ? 'true' : undefined}
              onClick={() => onSelect(answer.submissionId)}
              className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 rounded-2xl py-3 pr-1 pl-3.5 text-left"
            >
              {/* 익명 번호는 왼쪽, 이메일 상태 알약은 같은 줄 오른쪽 끝에 둔다 */}
              <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <b className="text-[15px] font-extrabold tabular-nums">{answer.anonymousNo}</b>
                <ContactTag status={answer.contactStatus} />
              </span>
              <span className="text-xs whitespace-nowrap text-muted tabular-nums">
                {toFullDateText(new Date(answer.submittedAt))} 제출
              </span>
            </button>
            <FavoriteButton
              favorite={answer.favorite}
              anonymousNo={answer.anonymousNo}
              disabled={favoritePending}
              onClick={() => onToggleFavorite(answer)}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
