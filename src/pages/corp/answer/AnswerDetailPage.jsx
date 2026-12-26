import { ChevronLeft } from 'lucide-react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH, corpProblemDetailPath } from '../../../constants/paths.js'
import { useAnswerReview, useToggleFavorite } from '../../../hooks/useAnswerReviews.js'
import AnswerPanel from './components/AnswerPanel.jsx'
import EvaluatingNotice from './components/EvaluatingNotice.jsx'
import FavoriteError from './components/FavoriteError.jsx'
import NoPassedNotice from './components/NoPassedNotice.jsx'
import PassedAnswerList from './components/PassedAnswerList.jsx'
import ProblemSummary from './components/ProblemSummary.jsx'

// 기업 답안 검토 상세. 선택한 답안은 주소의 submission에 두고, 없으면 첫 번째 통과 답안을 연다
export default function AnswerDetailPage() {
  const { problemId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isPending, isError, error, refetch } = useAnswerReview(problemId)

  // 관심 풀이 담기·빼기. 왼쪽 목록과 오른쪽 답안의 별이 함께 쓴다
  const toggle = useToggleFavorite()
  const toggleFavorite = ({ submissionId, favorite }) => toggle.mutate({ problemId, submissionId, favorite })

  const answers = data?.passedSubmissions ?? []
  const selected = answers.find((answer) => String(answer.submissionId) === searchParams.get('submission')) ?? answers[0]
  const notFound = error?.response?.status === 404

  // 들어올 때 받은 값. from은 온 화면의 주소다
  const { state } = useLocation()

  // 돌아갈 곳. 이 문제의 상세나 관심 풀이에서 왔으면 그 화면으로, 그 밖에는 답안 검토 목록으로 간다
  // 목록에서 왔으면 필터·정렬·페이지가 담긴 주소를 그대로 쓴다
  const fromProblem = state?.from === corpProblemDetailPath(problemId)
  const fromList = state?.from === PATH.CORP_ANSWER || state?.from?.startsWith(`${PATH.CORP_ANSWER}?`)
  const fromFavorite = state?.from === PATH.CORP_FAVORITE || state?.from?.startsWith(`${PATH.CORP_FAVORITE}?`)
  const back = fromProblem
    ? { to: state.from, label: '문제 상세' }
    : fromFavorite
      ? { to: state.from, label: '관심 풀이' }
      : { to: fromList ? state.from : PATH.CORP_ANSWER, label: '답안 검토' }

  return (
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-140">
      {/* 돌아가기. 이름은 돌아갈 화면 이름이다 */}
      <Link
        to={back.to}
        className="mt-3 inline-flex items-center gap-1 self-start text-base font-bold text-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden="true" size={20} />
        {back.label}
      </Link>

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
          <FavoriteError toggle={toggle} />
          {data.problem.reviewState === 'EVALUATING' ? (
            <EvaluatingNotice submissionCount={data.problem.submissionCount} />
          ) : selected ? (
            <div className="mt-4 grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,2.5fr)_minmax(0,7.5fr)] lg:grid-rows-[minmax(0,1fr)]">
              <PassedAnswerList
                answers={answers}
                selectedId={selected.submissionId}
                // 다른 답안을 골라도 돌아갈 곳을 잃지 않게 받은 값을 그대로 넘긴다
                onSelect={(submissionId) => setSearchParams({ submission: submissionId }, { replace: true, state })}
                onToggleFavorite={toggleFavorite}
                favoritePending={toggle.isPending}
              />
              {/* 스크롤바가 둥근 모서리 밖으로 나오지 않게 감싼다 */}
              <div className="min-w-0 lg:overflow-hidden lg:rounded-3xl">
                <AnswerPanel
                  problemId={problemId}
                  answer={selected}
                  onToggleFavorite={toggleFavorite}
                  favoritePending={toggle.isPending}
                />
              </div>
            </div>
          ) : (
            <NoPassedNotice />
          )}
        </>
      )}
    </div>
  )
}
