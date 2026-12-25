import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { OFFER_STATUS } from '../../../../constants/headhunt.js'
import { corpTalentPath } from '../../../../constants/paths.js'
import { toDayText } from '../../../../utils/date.js'

// 넓은 화면의 칸 너비
const COLUMNS =
  'lg:grid-cols-[minmax(0,16fr)_minmax(0,28fr)_minmax(0,11fr)_minmax(0,13fr)_minmax(0,13fr)_minmax(0,9fr)_7.5rem]'

// 닉네임 아래에 보일 제안 상태의 글자색. 없는 상태는 회색이다
const OFFER_COLOR = { PENDING: 'text-notice-ink', ACCEPTED: 'text-success-ink' }

// 인재 목록의 표. 줄을 누르면 그 인재의 풀이로 간다. field는 고른 분야의 번호이고, 전체면 빈 글자다
export default function TalentTable({ items, field }) {
  const heads = [
    '닉네임',
    field ? '분야' : '통과한 분야',
    '연습 통과',
    '연습 평균 점수',
    '공개 실무 통과',
    '최근 통과',
    '이동',
  ]

  return (
    <div className="lg:flex lg:min-h-0 lg:flex-col">
      {/* 표 머리. 오른쪽에 스크롤 막대 자리(14px)를 더 비워 아래 칸과 맞춘다 */}
      <div
        aria-hidden="true"
        className={`hidden flex-none gap-4 border-b border-line bg-canvas py-3 pr-9.5 pl-6 text-xs font-extrabold text-muted lg:grid ${COLUMNS}`}
      >
        {heads.map((head) => (
          <span key={head}>{head}</span>
        ))}
      </div>

      {/* 인재 목록. 줄이 많으면 표 머리는 두고 줄만 스크롤한다. 막대 자리는 줄이 적어도 늘 둔다 */}
      <ul className="relative scrollbar-card lg:min-h-0 lg:overflow-y-scroll">
        {items.map((talent) => (
          <li key={talent.userId} className="border-b border-corp-divider last:border-b-0">
            <TalentRow talent={talent} field={field} />
          </li>
        ))}
      </ul>
    </div>
  )
}

// 표의 한 줄. 줄 전체가 링크다. 키보드 초점 테두리는 스크롤 칸에 잘리지 않게 줄 안쪽에 그린다
function TalentRow({ talent, field }) {
  // 지금 목록 주소(분야·정렬·페이지 포함). 상세에서 돌아올 때 그대로 쓴다
  const { pathname, search } = useLocation()
  const { userId, nickname, fieldNames, practiceCount, averageScore, submissionCount, lastPassedAt, offerStatus } =
    talent

  return (
    <Link
      // 분야를 골랐으면 상세에서도 그 분야의 풀이부터 보여 준다
      to={`${corpTalentPath(userId)}${field ? `?field=${field}` : ''}`}
      state={{ from: `${pathname}${search}` }}
      className={`group flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 text-[14.5px] hover:bg-corp-canvas focus-visible:-outline-offset-2 lg:grid lg:px-6 lg:py-2.5 ${COLUMNS}`}
    >
      {/* 닉네임과 우리가 보낸 제안의 상태 */}
      <span className="min-w-0 max-lg:w-full">
        <b className="block truncate text-base font-extrabold tracking-[-0.01em]">{nickname}</b>
        {offerStatus && (
          <span className={`block text-[12.5px] font-bold ${OFFER_COLOR[offerStatus] ?? 'text-muted'}`}>
            제안 {OFFER_STATUS[offerStatus].label}
          </span>
        )}
      </span>
      <span className="flex flex-wrap gap-1.5 max-lg:w-full">
        {fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </span>
      <Value label="연습 통과">{practiceCount > 0 && `${practiceCount}문제`}</Value>
      <Value label="연습 평균">{averageScore !== null && `${averageScore}점`}</Value>
      <Value label="공개 실무 통과">{submissionCount > 0 && `${submissionCount}문제`}</Value>
      <Value label="최근 통과">{toDayText(new Date(lastPassedAt))}</Value>

      {/* 이동 버튼 모양. 줄 전체가 링크라서 보이기만 한다 */}
      <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-gray-line bg-surface px-4 text-[13px] font-extrabold whitespace-nowrap group-hover:text-corp-navy-hover max-lg:ml-auto">
        풀이 보기
        <ArrowRight aria-hidden="true" size={15} />
      </span>
    </Link>
  )
}

// 숫자 한 칸. 값이 없으면 '없음'으로 보인다. 칸 이름은 좁은 화면에서만 보인다
function Value({ label, children }) {
  return (
    <span className={`tabular-nums ${children ? 'font-bold' : 'text-muted'}`}>
      <span className="mr-1 text-[13px] font-semibold text-muted lg:sr-only">{label}</span>
      {children || '없음'}
    </span>
  )
}
