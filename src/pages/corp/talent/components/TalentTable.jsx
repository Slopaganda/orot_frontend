import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { OFFER_STATUS } from '../../../../constants/headhunt.js'
import { corpTalentPath } from '../../../../constants/paths.js'
import { toFullDayText } from '../../../../utils/date.js'

// 넓은 화면의 칸 너비
const COLUMNS =
  'lg:grid-cols-[minmax(0,15fr)_minmax(0,30fr)_minmax(0,10fr)_minmax(0,10fr)_minmax(0,10fr)_minmax(0,15fr)_minmax(0,10fr)]'

// 닉네임 아래에 보일 제안 상태의 글자색. 없는 상태는 회색이다
const OFFER_COLOR = { PENDING: 'text-notice-ink', ACCEPTED: 'text-success-ink' }

// 표 머리의 칸 이름
const HEADS = ['닉네임', '분야', '연습 통과', '연습 평균 점수', '공개 실무 통과', '최근 통과', '이동']

// 인재 목록의 표. 줄을 누르면 그 인재의 풀이로 간다. field는 고른 분야의 번호이고, 전체면 빈 글자다
export default function TalentTable({ items, field }) {
  return (
    // 줄이 많으면 이 칸이 스크롤한다. 표 머리도 안에 두어, 스크롤 막대가 생겨도 머리와 줄의 칸이 맞는다
    // isolate: 고정한 표 머리가 위의 정렬 목록을 덮지 않게 겹침 순서를 이 칸 안에 가둔다
    <div className="isolate scrollbar-card lg:min-h-0 lg:scroll-pt-10 lg:overflow-y-auto">
      {/* 표 머리. 스크롤해도 위에 남는다 */}
      <div
        aria-hidden="true"
        className={`sticky top-0 z-10 hidden gap-4 border-b border-line bg-canvas px-6 py-3 text-xs font-extrabold text-muted lg:grid ${COLUMNS}`}
      >
        {HEADS.map((head) => (
          <span key={head}>{head}</span>
        ))}
      </div>

      {/* 인재 목록 */}
      <ul className="relative">
        {/* 줄 높이는 아래 선까지 넣어 보낸 제안 표의 줄과 같게 한다 */}
        {items.map((talent) => (
          <li key={talent.userId} className="border-b border-corp-divider last:border-b-0 lg:grid lg:min-h-16">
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
      <Value label="최근 통과">{toFullDayText(new Date(lastPassedAt))}</Value>

      {/* 이동 버튼 모양. 줄 전체가 링크라서 보이기만 한다. 크기는 보낸 제안의 취소 버튼과 같다 */}
      <span className="inline-flex min-h-9 w-26 items-center justify-center gap-1.5 rounded-lg border border-gray-line bg-surface text-[13px] font-bold whitespace-nowrap group-hover:text-corp-navy-hover max-lg:ml-auto">
        풀이 보기
        <ArrowRight aria-hidden="true" size={15} />
      </span>
    </Link>
  )
}

// 숫자 한 칸. 값이 없으면 '없음'으로 보인다. 칸 이름은 좁은 화면에서만 보인다
function Value({ label, children }) {
  return (
    <span className="font-bold tabular-nums">
      <span className="mr-1 text-[13px] font-semibold text-muted lg:sr-only">{label}</span>
      {children || '없음'}
    </span>
  )
}
