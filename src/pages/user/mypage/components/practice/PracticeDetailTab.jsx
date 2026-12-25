import { ArrowLeft, ChevronDown, RotateCcw, Sparkles } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'
import Markdown from '../../../../../components/ui/Markdown.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { PATH, practiceProblemPath } from '../../../../../constants/paths.js'
import { usePracticeEvaluation, usePracticeSubmission } from '../../../../../hooks/usePractice.js'
import ProblemView from '../../../practice/components/ProblemView.jsx'
import { EvaluationSection } from '../../../practice/PracticeResultPage.jsx'
import { formatDateTime, getErrorMessage } from '../../../practice/utils/practiceFormat.js'

// 풀이를 찾지 못했을 때 이 화면에서만 쓰는 문구
const SUBMISSION_ERROR_MESSAGES = {
  PRACTICE_SUBMISSION_NOT_FOUND: '풀이를 찾을 수 없어요. 내 풀이가 아니거나 주소가 잘못됐을 수 있어요.',
}

// 마이페이지 안의 연습 풀이 결과 (/practice/submissions/:practiceSubmissionId)
// 문제 제목 카드 → 채점 결과 → 제출한 답안 → 문제 다시 보기 순서이고, 긴 내용은 바깥 큰 카드 하나만 스크롤한다
export default function PracticeDetailTab() {
  // 주소에 있는 풀이 번호
  const { practiceSubmissionId } = useParams()

  // 제안 받기 설정에서 들어왔으면 '목록으로'가 그곳으로 돌아간다
  const from = useLocation().state?.from

  // 풀이와 채점 결과 불러오기. 채점 중이면 결과를 계속 확인한다
  const submission = usePracticeSubmission(practiceSubmissionId)
  const evaluation = usePracticeEvaluation(practiceSubmissionId)

  // 없는 풀이인지. 다시 불러와도 같은 결과라서 따로 가른다
  const notFound = submission.error?.response?.status === 404

  return (
    // 넓은 화면에서는 남은 화면 높이(화면 - 헤더·제목 줄·여백 13.625rem)에 딱 맞추고, 내용이 더 길면 카드 안만 스크롤한다
    // 휴대폰에서는 칸이 여러 겹이라 글이 좁아지지 않게 바깥 칸부터 여백을 줄인다
    <div className="flex flex-col rounded-[22px] bg-surface p-1.5 shadow-md ring-1 ring-ink/5 sm:p-3 lg:h-[max(24rem,calc(100dvh-13.625rem))]">
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 rounded-[20px] bg-canvas p-3 sm:p-5.5">
        {/* 맨 위: 연습 기록으로 돌아가기 */}
        <Link
          to={from === `${PATH.MYPAGE}?tab=headhunt` ? from : `${PATH.MYPAGE}?tab=practice`}
          className="flex w-fit items-center gap-1.5 px-0.5 text-[13px] font-bold text-muted outline-ink hover:text-ink focus-visible:outline-2"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          목록으로
        </Link>

        {/* 내용. 목록으로 링크는 고정하고 이 안만 스크롤한다. 스크롤 막대는 카드 오른쪽 여백에 늘 보여 준다 */}
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 scrollbar-card lg:-mr-4.5 lg:overflow-y-scroll lg:overscroll-contain lg:pr-1">
          {/* 처음 불러오는 중 */}
          {submission.isPending && <Message>풀이를 불러오는 중이에요.</Message>}

          {/* 불러오지 못했을 때. 404면 다시 불러오기 버튼을 두지 않는다 */}
          {submission.isError && (
            <Message>
              <p>{getErrorMessage(submission.error, SUBMISSION_ERROR_MESSAGES)}</p>
              {!notFound && (
                <Button variant="outline" onClick={() => submission.refetch()}>
                  다시 불러오기
                </Button>
              )}
            </Message>
          )}

          {/* 다시 조회가 404면 받아 둔 이전 결과도 보여 주지 않는다 */}
          {submission.data && !notFound && (
            <DetailBody
              key={practiceSubmissionId}
              practiceSubmissionId={practiceSubmissionId}
              submission={submission.data}
              evaluation={evaluation}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// 불러온 풀이의 내용. 채점 상태에 따라 평가 영역이 바뀐다
function DetailBody({ practiceSubmissionId, submission, evaluation }) {
  const { problem, content, submittedAt } = submission

  // 평가 결과는 따로 계속 확인하는 값을 먼저 쓰고, 아직 없으면 풀이에 함께 온 값을 쓴다
  const currentEvaluation = evaluation.data ?? submission.evaluation

  return (
    <>
      {/* 문제 카드: 분야·제출 시각, 제목, 다시 풀기 버튼 */}
      <section className="shrink-0 rounded-[18px] border border-line bg-surface px-4 py-5 sm:px-5.5">
        <p className="flex items-center gap-2 text-[14px] font-semibold text-muted">
          <FieldChip name={problem.fieldName} />
          {formatDateTime(submittedAt)} 제출
        </p>
        <h2 className="mt-1.5 text-[22px] leading-[1.25] font-extrabold tracking-[-0.03em] text-balance">
          {problem.title}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            as={Link}
            to={practiceProblemPath(problem.practiceProblemId)}
            // 풀이 화면에서 이 답안을 불러올 수 있게 번호를 넘긴다
            state={{ lastSubmissionId: practiceSubmissionId }}
            variant="outline"
            size="sm"
            className="gap-1.5 whitespace-nowrap"
          >
            <RotateCcw aria-hidden="true" size={14} />
            같은 문제 다시 풀기
          </Button>
          <Button as={Link} to={PATH.PRACTICE} size="sm" className="gap-1.5 whitespace-nowrap">
            <Sparkles aria-hidden="true" size={14} />새 문제 풀기
          </Button>
        </div>
      </section>

      {/* 채점 중, 평가 오류, 결과 중 하나 */}
      <div className="shrink-0">
        <EvaluationSection
          practiceSubmissionId={practiceSubmissionId}
          evaluation={currentEvaluation}
          query={evaluation}
        />
      </div>

      {/* 제출한 답안 */}
      <details className="group shrink-0 rounded-[18px] border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[15px] font-extrabold sm:px-5.5">
          제출한 답안 보기
          <ChevronDown aria-hidden="true" size={18} className="text-muted transition group-open:rotate-180" />
        </summary>
        <div className="border-t border-line px-4 py-4 sm:px-5.5">
          <Markdown className="text-[15px] leading-[1.78] wrap-anywhere text-label">{content}</Markdown>
        </div>
      </details>

      {/* 문제 다시 보기 */}
      <details className="group shrink-0 rounded-[18px] border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[15px] font-extrabold sm:px-5.5">
          문제 다시 보기
          <ChevronDown aria-hidden="true" size={18} className="text-muted transition group-open:rotate-180" />
        </summary>
        <div className="border-t border-line px-4 py-4 sm:px-5.5">
          <ProblemView problem={problem} headingLevel={2} />
        </div>
      </details>
    </>
  )
}
