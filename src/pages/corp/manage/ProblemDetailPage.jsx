import { ChevronLeft } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { corpProblemStatusPath, PATH } from '../../../constants/paths.js'
import { useMyProblem } from '../../../hooks/useProblems.js'
import ProblemDetailBody from './components/ProblemDetailBody.jsx'
import ProblemDetailHeader from './components/ProblemDetailHeader.jsx'
import ProblemStatusPanel from './components/ProblemStatusPanel.jsx'
import useCountdown from './hooks/useCountdown.js'

// 내 기업 문제 상세 화면 (모집 중·마감)
export default function ProblemDetailPage() {
  // 주소에서 문제 번호를 꺼낸다
  const { problemId } = useParams()

  // 문제 번호가 바뀌면 상세를 새로 만든다
  return <ProblemDetail key={problemId} problemId={problemId} />
}

function ProblemDetail({ problemId }) {
  // 데이터, 불러오는 중, 실패, 실패 이유, 다시 불러오기
  const { data, isPending, isError, error, refetch } = useMyProblem(problemId, { enabled: true })

  // 전체 목록에서 들어왔으면 그 목록으로, 그 밖에는 문제 관리 첫 화면으로 돌아간다
  const { state } = useLocation()
  const listPath = state?.from?.startsWith(corpProblemStatusPath('')) ? state.from : null

  // 없는 문제(404)는 다시 불러도 같아서 다시 시도 버튼 없이 알린다
  const notFound = error?.response?.status === 404

  // 마감까지 남은 시간. 문제를 불러오기 전이거나 마감된 문제면 타이머를 돌리지 않는다
  const countdown = useCountdown(data?.deadlineAt, { paused: !data || data.status === 'CLOSED' })

  // 임시 저장 문제는 상세로 볼 수 없다
  const isDraft = data?.status === 'DRAFT'

  return (
    // 넓은 화면(lg)에서는 헤더 아래 남은 높이(화면 높이 - 헤더 5.5rem - 위아래 여백 3.5rem)를 꽉 채운다
    // 위쪽(뒤로 가기·제목)은 고정하고, 본문 카드 안만 스크롤한다
    <section className="flex flex-col lg:h-[calc(100dvh-9rem)] lg:min-h-96">
      <Link
        to={listPath ?? PATH.CORP_PROBLEM}
        className="mt-3 inline-flex items-center gap-1 self-start text-base font-bold text-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden="true" size={20} />
        {listPath ? '전체 목록' : '문제 관리'}
      </Link>

      {isPending && <Message>불러오는 중이에요.</Message>}

      {/* 불러오기에 실패했을 때 */}
      {isError && (
        <Message>
          {notFound ? '찾을 수 없는 문제예요.' : '문제를 불러오지 못했어요.'}
          {!notFound && (
            <Button variant="outline" onClick={() => refetch()}>
              다시 시도
            </Button>
          )}
        </Message>
      )}

      {/* 임시 저장 문제는 상세로 볼 수 없다 */}
      {isDraft && <Message>아직 게시하지 않은 문제예요.</Message>}

      {/* 불러온 문제를 보여 준다 */}
      {data && !isDraft && (
        <>
          {/* PC는 왼쪽 칸에 제목 카드와 본문 카드, 오른쪽 칸에 모집 현황이 위에서부터 놓인다. 태블릿·모바일은 제목, 모집 현황, 본문 순서다 */}
          <div className="mt-3 grid gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)]">
            <div className="flex flex-col gap-4 max-lg:contents lg:min-h-0">
              <div className="max-lg:order-first lg:contents">
                <ProblemDetailHeader problem={data} />
              </div>
              <ProblemDetailBody problem={data} />
            </div>
            <ProblemStatusPanel problem={data} countdown={countdown} />
          </div>
        </>
      )}
    </section>
  )
}
