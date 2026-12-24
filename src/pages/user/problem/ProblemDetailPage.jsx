import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { useProblem } from '../../../hooks/useProblems.js'
import JoinConfirmDialog from './components/JoinConfirmDialog.jsx'
import ProblemCompanyButton from './components/ProblemCompanyButton.jsx'
import ProblemCompanyDialog from '../../../components/ui/ProblemCompanyDialog.jsx'
import ProblemDetailBody from './components/ProblemDetailBody.jsx'
import ProblemDetailHeader from './components/ProblemDetailHeader.jsx'
import ProblemJoinBar from './components/ProblemJoinBar.jsx'
import ProblemJoinPanel from './components/ProblemJoinPanel.jsx'
import useCountdown from './hooks/useCountdown.js'
import useJoinFlow from './hooks/useJoinFlow.js'

// 실무 문제 상세 화면. 주소의 문제 번호로 문제를 불러온다
export default function ProblemDetailPage() {
  // 주소에서 문제 번호를 꺼낸다
  const { problemId } = useParams()

  // 문제 번호가 바뀌면 key가 달라져 상세를 새로 만든다. 이전 문제의 확인 창과 찾은 풀이가 남지 않는다
  return <ProblemDetail key={problemId} problemId={problemId} />
}

// 문제 하나의 상세. 문제 번호가 바뀔 때마다 새로 만들어진다
function ProblemDetail({ problemId }) {
  // 서버에서 문제 상세를 불러온다. 주소의 문제 번호가 바뀌면 자동으로 다시 불러온다
  // - data: 받은 문제, isPending: 불러오는 중, isError: 실패, error: 실패 이유, refetch: 다시 불러오기
  const { data, isPending, isError, error, refetch } = useProblem(problemId)

  // 없는 문제와 마감된 문제(404)는 다시 불러도 같아서 다시 시도 버튼 없이 알린다
  const notFound = error?.response?.status === 404

  // 마감까지 남은 시간. 참여 칸(PC)과 참여 바(태블릿·모바일)가 같이 쓰므로 여기서 한 번만 센다
  const countdown = useCountdown(data?.deadlineAt, { paused: !data })

  // 기업 정보 창이 열려 있는지
  const [companyOpen, setCompanyOpen] = useState(false)

  // 참여하기 버튼의 동작: 내 풀이 찾기, 확인 창 열기, 풀이 화면으로 이동
  const joinFlow = useJoinFlow(problemId)

  return (
    // PC: 헤더 아래 남은 높이를 채운다(화면 높이 - 헤더 4.5rem - 위 여백 1.5rem - 아래 여백 3rem). 위쪽(뒤로 가기, 기업 카드)은 고정하고 본문 카드 안만 스크롤한다
    <section className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-180">
      {/* 목록으로 돌아가는 링크 */}
      <Link
        to={PATH.PROBLEMS}
        className="mt-3 inline-flex items-center gap-1 self-start text-base font-bold text-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden="true" size={20} />
        문제 목록
      </Link>

      {isPending && <Message>불러오는 중이에요.</Message>}

      {isError && (
        <Message>
          {notFound ? '마감되었거나 찾을 수 없는 문제예요.' : '문제를 불러오지 못했어요.'}
          {!notFound && (
            <Button variant="outline" onClick={() => refetch()}>
              다시 시도
            </Button>
          )}
        </Message>
      )}

      {/* 불러온 뒤에 본문 카드와 참여 정보를 보여 준다. PC는 본문 오른쪽에 참여 칸, 태블릿·모바일은 본문 아래에 붙는 참여 바 */}
      {data && (
        <>
          <div className="mt-4 grid items-start gap-7 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[minmax(0,1fr)]">
            {/* 왼쪽 칸: 제목 카드와 본문 카드. 태블릿·모바일은 칸을 풀어서 제목, 기업·참여, 본문 순서가 된다 */}
            <div className="flex flex-col gap-4 max-lg:contents lg:min-h-0 lg:self-stretch">
              <div className="max-lg:order-first lg:contents">
                <ProblemDetailHeader problem={data} />
              </div>
              <ProblemDetailBody problem={data} />
            </div>
            {/* 오른쪽 칸: 참여 칸 아래에 기업 카드(기업 정보 보기). 태블릿·모바일은 참여 칸이 없어서 기업 카드만 본문 위에 놓인다 */}
            <div className="order-first flex flex-col gap-3 lg:order-none">
              <ProblemJoinPanel
                problem={data}
                countdown={countdown}
                onJoin={joinFlow.join}
                joining={joinFlow.joining}
              />
              <ProblemCompanyButton company={data.company} onClick={() => setCompanyOpen(true)} />
            </div>
          </div>
          <ProblemJoinBar problem={data} countdown={countdown} onJoin={joinFlow.join} joining={joinFlow.joining} />
        </>
      )}

      {/* 기업 정보 창. 기업 정보 보기를 누르면 뜬다 */}
      {companyOpen && data && <ProblemCompanyDialog company={data.company} onClose={() => setCompanyOpen(false)} />}

      {/* 참여 확인 창. 참여하기를 누르면 뜬다. 창이 열린 채 다른 문제로 이동하면 새 문제를 불러오기 전까지 열지 않는다 */}
      {joinFlow.open && data && (
        <JoinConfirmDialog
          hasSubmission={joinFlow.hasSubmission}
          lookupFailed={joinFlow.lookupFailed}
          timeLimitMinutes={data.timeLimitMinutes}
          errorMessage={joinFlow.error}
          joining={joinFlow.joining}
          onConfirm={joinFlow.confirm}
          onCancel={joinFlow.close}
        />
      )}
    </section>
  )
}
