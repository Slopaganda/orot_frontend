import { Building2, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Badge from '../../../../../components/ui/Badge.jsx'
import Button from '../../../../../components/ui/Button.jsx'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import Pagination from '../../../../../components/ui/Pagination.jsx'
import { SOLUTION_TYPE_LABEL, SOLUTION_TYPE_OPTIONS } from '../../../../../constants/headhunt.js'
import { practiceResultPath, submissionResultPath } from '../../../../../constants/paths.js'
import { DIFFICULTY_LABEL } from '../../../../../constants/practice.js'
import { useMyHeadhuntSolutions, useUpdateSolutionHidden } from '../../../../../hooks/useHeadhunt.js'
import { toFullDateText } from '../../../../../utils/date.js'
import FilterChips from './FilterChips.jsx'

// 화면의 한 쪽에 보여 줄 줄 수
const PAGE_SIZE = 10

// 풀이 종류마다 다른 알약 색
const SOLUTION_TYPE_TONE = { SUBMISSION: 'orange', PRACTICE: 'notice' }

// 기업에 보여 줄 풀이 목록. 풀이마다 숨기거나 다시 보이게 한다. headhunt는 내 포지션 제안 설정이다
export default function SolutionVisibilityList({ headhunt }) {
  // 고른 풀이 종류. 빈 글자면 전체
  const [solutionType, setSolutionType] = useState('')

  // 지금 페이지(0부터)
  const [page, setPage] = useState(0)

  // 풀이 목록 불러오기
  const { data, isPending, isPlaceholderData, refetch } = useMyHeadhuntSolutions({
    solutionType: solutionType || undefined,
    page,
    size: PAGE_SIZE,
  })

  // 거르지 않은 전체 개수. 보이는 것과 숨긴 것을 빼면 마감이나 평가를 기다리는 풀이가 남는다. 첫 화면에서는 위와 같은 요청이다
  const { data: all } = useMyHeadhuntSolutions({ page: 0, size: PAGE_SIZE })
  const waitingCount = all ? Math.max(0, all.totalElements - headhunt.visibleCount - headhunt.hiddenCount) : 0

  // 종류를 바꾸면 첫 페이지부터 본다
  const handleTypeChange = (value) => {
    setSolutionType(value)
    setPage(0)
  }

  return (
    <>
      {/* 개수(왼쪽)와 종류 칩(오른쪽) */}
      <div className="mt-5 mb-3 flex flex-none flex-wrap items-center justify-between gap-3">
        <h3 className="text-[17px] font-extrabold tracking-[-0.02em] tabular-nums">
          기업에 보여 줄 풀이 <span className="text-blue-ink">{headhunt.visibleCount}개</span>
          <span className="ml-2 text-sm font-semibold text-muted">
            숨김 {headhunt.hiddenCount}개 · 대기 {waitingCount}개
          </span>
        </h3>
        <FilterChips
          label="풀이 종류"
          options={SOLUTION_TYPE_OPTIONS}
          value={solutionType}
          onChange={handleTypeChange}
        />
      </div>

      {isPending && <Message>풀이를 불러오는 중이에요.</Message>}

      {!isPending && !data && (
        <Message>
          <p>풀이를 불러오지 못했어요.</p>
          <Button variant="outline" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        </Message>
      )}

      {data?.items.length === 0 && (
        <Message>
          {solutionType ? '이 종류의 통과한 풀이가 없어요.' : '아직 통과한 풀이가 없어요. 통과하면 여기에 모여요.'}
        </Message>
      )}

      {data?.items.length > 0 && (
        // 종류나 페이지가 바뀌면 스크롤이 맨 위로 간다. 더 있는 것을 알도록 스크롤 막대를 늘 보여 준다
        <div
          key={`${solutionType}-${page}`}
          className="min-h-0 rounded-2xl bg-surface scrollbar-card lg:overflow-y-auto lg:overscroll-contain"
        >
          <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-surface">
            {data.items.map((solution) => (
              <SolutionVisibilityRow key={`${solution.solutionType}-${solution.solutionId}`} solution={solution} />
            ))}
          </ul>
        </div>
      )}

      {/* 페이지 번호. 이전 목록을 보여 주는 동안에는 눌러도 무시한다 */}
      {data && (
        <Pagination page={page} totalPages={data.totalPages} onChange={(next) => !isPlaceholderData && setPage(next)} />
      )}

      <p className="mt-3 flex-none px-1 text-[13.5px] leading-6 break-keep text-muted">
        기업에는 닉네임(<b className="text-ink">{headhunt.nickname}</b>)이 보여요. 공개 실무 풀이는 통과하고 문제가
        마감되면 보이고, 그 전에도 미리 숨길 수 있어요.
      </p>
    </>
  )
}

// 풀이 한 줄. 숨기기 요청은 줄마다 따로 보낸다
function SolutionVisibilityRow({ solution }) {
  const { solutionType, solutionId, title, fieldNames, difficulty, companyName, totalScore, submittedAt } = solution
  const { passed, hidden } = solution

  // 숨기기·다시 보이기 요청
  const update = useUpdateSolutionHidden()

  // 지금 목록 주소. 상세의 '목록으로'가 이곳으로 돌아온다
  const { pathname, search } = useLocation()

  // 줄을 누르면 갈 풀이 상세
  const detailPath = solutionType === 'PRACTICE' ? practiceResultPath(solutionId) : submissionResultPath(solutionId)

  // 점수 칸. 실무 풀이는 점수가 없고, 결과가 나오기 전이면 통과로 보이지 않게 한다
  const result = passed ? '통과' : '평가 대기'

  return (
    <li className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-canvas lg:grid-cols-[minmax(0,45fr)_minmax(0,10fr)_minmax(0,25fr)_minmax(0,10fr)_minmax(0,10fr)]">
      <div className="col-span-2 min-w-0 lg:col-span-1">
        <p className={`truncate text-[15.5px] font-extrabold ${hidden ? 'text-muted' : ''}`}>
          {/* 링크를 줄 전체로 넓힌다. 숨기기 버튼은 링크 위에 올려서 따로 눌리게 한다 */}
          <Link to={detailPath} state={{ from: `${pathname}${search}` }} className="after:absolute after:inset-0">
            {title}
          </Link>
        </p>

        {/* 기업(연습은 난이도), 제출 시각 */}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted tabular-nums">
          {companyName ? (
            <span className="flex items-center gap-1.5">
              <Building2 aria-hidden="true" size={13} />
              {companyName}
            </span>
          ) : (
            <span>{DIFFICULTY_LABEL[difficulty]}</span>
          )}
          <span className="flex items-center gap-1.5">
            <Send aria-hidden="true" size={13} />
            {toFullDateText(new Date(submittedAt))} 제출
          </span>
        </p>
        {update.isError && (
          <p role="alert" className="mt-1 text-[13px] font-semibold text-error-ink">
            바꾸지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        )}
      </div>

      {/* 좁은 화면에서는 종류와 분야, 점수가 한 칸에 같이 놓인다 */}
      <div className="flex flex-wrap items-center gap-1.5 lg:contents">
        <span className="max-lg:mr-1">
          <Badge tone={SOLUTION_TYPE_TONE[solutionType]}>{SOLUTION_TYPE_LABEL[solutionType]}</Badge>
        </span>
        <span className="flex flex-wrap gap-1.5">
          {fieldNames.map((name) => (
            <FieldChip key={name} name={name} />
          ))}
        </span>
        <b className="text-sm font-extrabold tabular-nums max-lg:ml-1">
          {totalScore === null ? result : `${totalScore}점`}
        </b>
      </div>

      <Button
        variant="outline"
        size="sm"
        aria-label={`${title} ${hidden ? '다시 보이기' : '숨기기'}`}
        disabled={update.isPending}
        onClick={() => update.mutate({ solutionType, solutionId, hidden: !hidden })}
        className="relative min-w-24 justify-self-end whitespace-nowrap"
      >
        {hidden ? '다시 보이기' : '숨기기'}
      </Button>
    </li>
  )
}
