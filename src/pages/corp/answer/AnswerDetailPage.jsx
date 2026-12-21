import { ChevronLeft } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { useAnswerReview } from '../../../hooks/useAnswerReviews.js'
import AnswerPanel from './components/AnswerPanel.jsx'
import EvaluatingNotice from './components/EvaluatingNotice.jsx'
import PassedAnswerList from './components/PassedAnswerList.jsx'
import ProblemSummary from './components/ProblemSummary.jsx'

// 기업 답안 검토 상세. 선택한 답안은 주소의 submission에 두고, 없으면 첫 번째 통과 답안을 연다
export default function AnswerDetailPage() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isPending, isError, error, refetch } = useAnswerReview(problemId)

  const answers = data?.passedSubmissions ?? []
  const selected = answers.find((answer) => String(answer.submissionId) === searchParams.get('submission')) ?? answers[0]
  const notFound = error?.response?.status === 404

  // 들어온 화면으로 돌아간다. 주소로 바로 열어 앞 화면이 없으면 목록으로 간다
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(PATH.CORP_ANSWER, { replace: true }))

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-9rem)] lg:min-h-140">
      <button
        type="button"
        onClick={goBack}
        className="mt-3 inline-flex cursor-pointer items-center gap-1 self-start text-base font-bold text-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden="true" size={20} />
        뒤로
      </button>

      {isPending && <Message>문제를 불러오는 중이에요.</Message>}

      {isError && (
        <Message>
          <p>{notFound ? '문제를 찾을 수 없어요.' : '문제를 불러오지 못했어요.'}</p>
          {!notFound && <Button onClick={() => refetch()}>다시 불러오기</Button>}
        </Message>
      )}

      {data && !notFound && (
        <>
          <ProblemSummary problem={data.problem} />
          {data.problem.reviewState === 'EVALUATING' ? (
            <EvaluatingNotice submissionCount={data.problem.submissionCount} />
          ) : selected ? (
            <div className="mt-4 grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
              <PassedAnswerList
                answers={answers}
                selectedId={selected.submissionId}
                onSelect={(submissionId) => setSearchParams({ submission: submissionId }, { replace: true })}
              />
              {/* 스크롤바가 둥근 모서리 밖으로 나오지 않게 감싼다 */}
              <div className="min-w-0 lg:overflow-hidden lg:rounded-3xl">
                <AnswerPanel problemId={problemId} answer={selected} />
              </div>
            </div>
          ) : (
            <Message>AI 1차 평가를 통과한 답안이 없어요.</Message>
          )}
        </>
      )}
    </div>
  )
}
