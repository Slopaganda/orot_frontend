import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import Message from '../../../../components/ui/Message.jsx'
import { corpProblemStatusPath } from '../../../../constants/paths.js'
import { useMyProblems } from '../../../../hooks/useProblems.js'
import ProblemCard from './ProblemCard.jsx'

// 한 열에 보여 줄 최근 문제 수
const COLUMN_SIZE = 3

// 상태 하나의 열. 맨 위에 이름과 전체 개수, 아래에 그 상태의 최근 문제 카드, 맨 아래에 전체 보기가 놓인다
export default function StatusColumn({ column }) {
  const { status, param, label, desc, image, dotClass, cardClass, empty, emptyDesc, emptyIcon: EmptyIcon } = column

  const { data, isPending, isError, refetch } = useMyProblems({ status, page: 0, size: COLUMN_SIZE })

  return (
    <section className="flex flex-col rounded-3xl border border-gray-line bg-surface p-4 sm:p-5">
      {/* 열 머리: 상태 점과 이름, 설명, 전체 개수, 오른쪽에 상태 일러스트 */}
      <div className="flex items-center justify-between gap-3 px-1 pb-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-[-0.02em]">
            <i aria-hidden="true" className={`size-2.25 rounded-full ${dotClass}`} />
            {label}
            {data && <span className="text-base font-bold text-corp-text-4">{data.totalElements}</span>}
          </h2>
          <p className="mt-1 text-[14.5px] text-muted break-keep">{desc}</p>
        </div>
        <img src={image} alt="" aria-hidden="true" className="size-16 flex-none sm:size-18" />
      </div>

      {/* 로딩, 에러, 빈 목록, 카드 중 하나만 보인다 */}
      {isPending && <Message>불러오는 중이에요.</Message>}

      {isError && (
        <Message>
          <p className="break-keep">문제를 불러오지 못했어요.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        </Message>
      )}

      {data &&
        (data.items.length === 0 ? (
          // 문제가 하나도 없을 때: 카드와 같은 색 상자 안에 아이콘과 안내를 가운데에 놓는다
          <div
            className={`flex min-h-56 flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl px-6 text-center ${cardClass}`}
          >
            <EmptyIcon aria-hidden="true" size={26} strokeWidth={1.75} className="mb-2 text-corp-text-4" />
            <p className="text-[15px] font-extrabold text-muted break-keep">{empty}</p>
            <p className="text-[13px] text-corp-text-4 break-keep">{emptyDesc}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {data.items.map((problem) => (
              <ProblemCard key={problem.problemId} problem={problem} className={cardClass} />
            ))}
          </div>
        ))}

      {/* 이 상태의 전체 목록 화면으로 간다. 문제가 없으면 보이지 않는다 */}
      {data?.items.length > 0 && (
        <Link
          to={corpProblemStatusPath(param)}
          className="mt-auto flex items-center justify-center gap-0.5 pt-5 text-[13px] font-bold text-muted hover:text-corp-navy"
        >
          전체 보기
          <ChevronRight aria-hidden="true" size={14} />
        </Link>
      )}
    </section>
  )
}
