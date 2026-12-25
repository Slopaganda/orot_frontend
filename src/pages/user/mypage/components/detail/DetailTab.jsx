import { ArrowLeft, Lock } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { PATH } from '../../../../../constants/paths.js'
import { useSubmissionDetail } from '../../../../../hooks/useSubmission.js'
import MyPageCard from '../MyPageCard.jsx'
import AnswerCard from './AnswerCard.jsx'
import AnswerStatusBadge from './AnswerStatusBadge.jsx'
import FeedbackCard from './FeedbackCard.jsx'
import ProblemCard from './ProblemCard.jsx'
import { RESULT_STATUS, isEvaluated } from './detailStatus.js'

// '목록으로'가 그대로 돌아갈 수 있는 곳
const BACK_PATHS = [`${PATH.MYPAGE}?tab=headhunt`, `${PATH.MYPAGE}?tab=contact`]

// 마이페이지 안의 풀이 결과 (/submissions/:submissionId). 문제 카드와 AI 피드백, 공개 문제면 제출한 답안을 보여 준다
export default function DetailTab() {
  // 주소에 있는 풀이 번호
  const { submissionId } = useParams()

  // 제안 받기 설정이나 이메일 전달 내역에서 들어왔으면 '목록으로'가 그곳으로 돌아간다
  const from = useLocation().state?.from

  // 풀이 상세 불러오기
  const { data, isPending, isError, error, refetch } = useSubmissionDetail(submissionId)

  // 없는 풀이인지. 다시 불러와도 같은 결과라서 따로 가른다
  const notFound = error?.response?.status === 404

  // 돌아갈 탭. 불러오기 전에는 임시 저장
  const backTab = RESULT_STATUS[data?.status]?.tab ?? 'draft'

  return (
    // 넓은 화면에서는 남은 화면 높이(화면 - 헤더·제목 줄·여백 13.625rem)에 딱 맞추고, 내용이 더 길면 카드 안만 스크롤한다. 짧으면 내 답안 카드가 남는 자리를 채운다
    <div className="flex flex-col rounded-[22px] bg-surface p-3 shadow-md ring-1 ring-ink/5 lg:h-[max(24rem,calc(100dvh-13.625rem))]">
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 rounded-[20px] bg-canvas p-5.5">
        {/* 맨 위: 목록으로 돌아가기 */}
        <Link
          to={BACK_PATHS.includes(from) ? from : `${PATH.MYPAGE}?tab=${backTab}`}
          className="flex w-fit items-center gap-1.5 px-0.5 text-[13px] font-bold text-muted outline-ink hover:text-ink focus-visible:outline-2"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          목록으로
        </Link>

        {/* 내용. 목록으로 링크는 고정하고 이 안만 스크롤한다 */}
        <div className="flex min-h-0 flex-1 flex-col gap-3.5 lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl">
          {/* 처음 불러오는 중 */}
          {isPending && <Message>풀이를 불러오는 중이에요.</Message>}

          {/* 불러오지 못했을 때. 404면 다시 불러오기 버튼을 두지 않는다 */}
          {isError && (
            <Message>
              <p>{notFound ? '풀이를 찾을 수 없어요.' : '풀이를 불러오지 못했어요.'}</p>
              {!notFound && (
                <Button variant="outline" onClick={() => refetch()}>
                  다시 불러오기
                </Button>
              )}
            </Message>
          )}

          {/* 다시 조회가 404면 받아 둔 이전 결과도 보여 주지 않는다 */}
          {data && !notFound && (
            <>
              {/* 문제 카드. 공개 문제면 문제 보기 창으로 문제 내용을 본다 */}
              <ProblemCard detail={data} />
              {/* AI 피드백: 평가가 끝난 풀이에만 */}
              {isEvaluated(data.status) && <FeedbackCard submissionId={data.submissionId} />}
              {/* 공개 문제면 내 답안, 비공개면 잠금 안내 */}
              {data.isPublic ? (
                <AnswerCard content={data.content} status={data.status} />
              ) : (
                <MyPageCard>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="flex items-center gap-3 text-sm text-muted">
                      <Lock aria-hidden="true" size={18} className="flex-none" />
                      비공개 문제는 문제 내용과 제출한 답안을 다시 볼 수 없어요.
                    </p>
                    <AnswerStatusBadge status={data.status} />
                  </div>
                </MyPageCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
