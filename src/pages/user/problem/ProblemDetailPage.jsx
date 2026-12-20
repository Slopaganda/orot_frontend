import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { useProblem } from '../../../hooks/useProblems.js'
import JoinConfirmDialog from './components/JoinConfirmDialog.jsx'
import ProblemDetailBody from './components/ProblemDetailBody.jsx'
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

  // 참여하기 버튼의 동작: 내 풀이 찾기, 확인 창 열기, 풀이 화면으로 이동
  const joinFlow = useJoinFlow(problemId)

  return (
    <section className="flex flex-col">
      {/* 목록으로 돌아가는 버튼 */}
      <Link
        to={PATH.PROBLEMS}
        className="inline-flex min-h-9.5 items-center gap-1.5 self-start rounded-full bg-surface pr-3.5 pl-2.5 text-[13.5px] font-bold text-label shadow-sm ring-1 ring-ink/10"
      >
        <ArrowLeft size={16} aria-hidden="true" />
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
          <div className="mt-4 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px]">
            <ProblemDetailBody problem={data} />
            <ProblemJoinPanel problem={data} countdown={countdown} onJoin={joinFlow.join} joining={joinFlow.joining} />
          </div>
          <ProblemJoinBar problem={data} countdown={countdown} onJoin={joinFlow.join} joining={joinFlow.joining} />
        </>
      )}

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
