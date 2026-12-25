import { ArrowRight, Briefcase, Code, Info } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import Pagination from '../../../../../components/ui/Pagination.jsx'
import { PATH, receivedOfferPath, submissionResultPath } from '../../../../../constants/paths.js'
import { useEmailTransfers } from '../../../../../hooks/useUser.js'
import { toFullDayText } from '../../../../../utils/date.js'
import FilterChips from '../headhunt/FilterChips.jsx'
import HeadhuntPanel from '../headhunt/HeadhuntPanel.jsx'

// 한 쪽에 보여 줄 카드 수. 한 줄에 세 장이라 3의 배수로 둔다
const PAGE_SIZE = 9

// 위쪽 칩. 빈 글자면 전체
const TYPE_OPTIONS = [
  { value: '', label: '전체' },
  { value: 'PROBLEM', label: '실무 문제' },
  { value: 'OFFER', label: '포지션 제안' },
]

// 전달 경로마다 다른 아이콘과 색, 이름, 링크 글자, 이동할 주소
const TYPE_VIEW = {
  PROBLEM: {
    label: '실무 문제',
    icon: Code,
    color: 'border-blue-line bg-blue-bg text-blue-ink',
    action: '풀이 보기',
    path: (item) => submissionResultPath(item.submissionId),
  },
  OFFER: {
    label: '포지션 제안',
    icon: Briefcase,
    color: 'border-success-line bg-success-bg text-success-ink',
    action: '제안 보기',
    path: (item) => receivedOfferPath(item.offerId),
  },
}

// 마이페이지 '이메일 전달 내역' 탭. 내 이메일이 어느 기업에 전달됐는지 최신순 카드로 보여 준다
export default function EmailTransferTab() {
  // 고른 종류. 빈 글자면 전체
  const [type, setType] = useState('')

  // 지금 페이지(0부터)
  const [page, setPage] = useState(0)

  const { data, isPending, isPlaceholderData, refetch } = useEmailTransfers({
    type: type || undefined,
    page,
    size: PAGE_SIZE,
  })

  // 받아 둔 목록이 없을 때의 안내. 받아 둔 목록이 있으면 다시 불러오기가 실패해도 그대로 보여 준다
  const notice = isPending ? (
    <Message>전달 내역을 불러오는 중이에요.</Message>
  ) : (
    !data && (
      <Message>
        <p>전달 내역을 불러오지 못했어요.</p>
        <Button variant="outline" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </Message>
    )
  )

  // 처음 들어왔을 때는 안내만 보여 준다. 종류나 페이지를 바꾼 뒤에는 칩이 남아야 하므로 목록 자리에 둔다
  if (notice && type === '' && page === 0) return notice

  // 한 번도 전달된 적이 없을 때. 고른 종류에만 없는 것과 따로 안내한다
  if (type === '' && !isPlaceholderData && data?.totalElements === 0) {
    return (
      <Message>
        <p className="text-base font-extrabold text-ink">아직 전달된 이메일이 없어요</p>
        <p className="break-keep">기업이 내 풀이를 보고 연락처를 요청하거나, 내가 제안을 수락하면 여기에 쌓여요.</p>
      </Message>
    )
  }

  // 종류를 바꾸면 첫 페이지부터 본다
  const handleTypeChange = (value) => {
    setType(value)
    setPage(0)
  }

  return (
    <HeadhuntPanel label="이메일 전달 내역">
      {/* 개수(왼쪽)와 종류 칩(오른쪽) */}
      <div className="mb-3.5 flex flex-none flex-wrap items-start justify-between gap-3">
        <h2 className="flex items-baseline gap-2 text-lg font-extrabold tracking-[-0.02em]">
          이메일 전달 내역 {data && <span className="tabular-nums">{data.totalElements}건</span>}
        </h2>
        <FilterChips label="전달 종류" options={TYPE_OPTIONS} value={type} onChange={handleTypeChange} />
      </div>

      {notice ||
        (data.items.length === 0 ? (
          <Message>이 종류의 전달 내역이 없어요.</Message>
        ) : (
          // 종류나 페이지가 바뀌면 스크롤이 맨 위로 간다
          <div key={`${type}-${page}`} className="min-h-0 scrollbar-card lg:overflow-y-auto lg:overscroll-contain">
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {data.items.map((item) => (
                <TransferCard key={`${item.type}-${item.offerId ?? item.submissionId}`} item={item} />
              ))}
            </ul>
          </div>
        ))}

      {/* 페이지 번호. 이전 목록을 보여 주는 동안에는 눌러도 무시한다 */}
      {data && (
        <Pagination page={page} totalPages={data.totalPages} onChange={(next) => !isPlaceholderData && setPage(next)} />
      )}

      <p className="mt-3.5 flex flex-none items-center gap-2 px-1 text-[13.5px] leading-6 break-keep text-muted">
        <Info aria-hidden="true" size={16} className="flex-none" />
        이미 전달된 이메일은 동의를 철회해도 되돌릴 수 없어요.
      </p>
    </HeadhuntPanel>
  )
}

// 전달 한 건. 카드 전체가 링크다
function TransferCard({ item }) {
  const view = TYPE_VIEW[item.type]
  const Icon = view.icon

  return (
    <li className="min-w-0">
      <Link
        to={view.path(item)}
        // 상세의 '목록으로'가 이 탭으로 돌아오게 한다
        state={{ from: `${PATH.MYPAGE}?tab=contact` }}
        className="group flex h-full flex-col rounded-2xl bg-surface p-4 outline-ink hover:ring-1 hover:ring-ink/15 focus-visible:outline-2"
      >
        {/* 종류 아이콘 옆에 기업 이름과 종류 */}
        <span className="flex items-center gap-3">
          <span className={`flex size-11 flex-none items-center justify-center rounded-xl border ${view.color}`}>
            <Icon aria-hidden="true" size={20} />
          </span>
          <span className="min-w-0">
            <b className="block truncate text-[15.5px] font-extrabold">{item.companyName}</b>
            <span className="mt-0.5 block text-[13px] text-muted">{view.label}</span>
          </span>
        </span>
        <span className="mt-3.5 mb-3.5 truncate text-[14px] font-bold text-label">{item.title}</span>

        {/* 전달 날짜와 이동 글자. 카드 전체가 링크라서 글자는 보이기만 한다 */}
        <span className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <span className="text-[13px] text-muted tabular-nums">{toFullDayText(new Date(item.sentAt))} 전달</span>
          <span className="inline-flex items-center gap-1 text-[13px] font-extrabold whitespace-nowrap group-hover:text-blue-ink">
            {view.action}
            <ArrowRight aria-hidden="true" size={14} />
          </span>
        </span>
      </Link>
    </li>
  )
}
