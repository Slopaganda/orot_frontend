import { ArrowLeft, Lock } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { PATH, submissionSolvePath } from '../../../../../constants/paths.js'
import { useSubmissionDetail } from '../../../../../hooks/useSubmission.js'
import { toDeadlineText, toFullDateText } from '../../../../../utils/date.js'
import Markdown from '../../../submission/components/Markdown.jsx'
import MyPageCard from '../MyPageCard.jsx'
import FeedbackCard from './FeedbackCard.jsx'
import { RESULT_STATUS, isEvaluated } from './detailStatus.js'

// 마이페이지 안의 풀이 결과 (/submissions/:submissionId). 상태와 AI 피드백, 공개 문제면 문제와 제출한 답안을 보여 준다
export default function DetailTab() {
  // 주소에 있는 풀이 번호
  const { submissionId } = useParams()

  // 풀이 상세 불러오기
  const { data, isPending, isError, error, refetch } = useSubmissionDetail(submissionId)

  // 없는 풀이인지. 다시 불러와도 같은 결과라서 따로 가른다
  const notFound = error?.response?.status === 404

  // 돌아갈 탭. 불러오기 전에는 임시 저장
  const backTab = RESULT_STATUS[data?.status]?.tab ?? 'draft'

  return (
    // 넓은 화면에서는 내용만큼 늘어나다가, 남은 화면 높이(화면 - 헤더·제목·여백 12.5rem)를 넘으면 카드 안만 스크롤한다
    <div className="flex flex-col rounded-[26px] bg-surface p-3 shadow-[0_30px_70px_rgba(30,47,102,0.1)] ring-1 ring-ink/5 lg:max-h-[max(24rem,calc(100dvh-12.5rem))]">
      <div className="flex min-h-0 flex-col gap-3.5 rounded-[20px] bg-canvas p-5.5">
        {/* 맨 위: 목록으로 돌아가기 */}
        <Link
          to={`${PATH.MYPAGE}?tab=${backTab}`}
          className="flex w-fit items-center gap-1.5 px-0.5 text-[13px] font-bold text-muted outline-ink hover:text-ink focus-visible:outline-2"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          목록으로
        </Link>

        {/* 내용. 목록으로 링크는 고정하고 이 안만 스크롤한다 */}
        <div className="flex min-h-0 flex-col gap-3.5 lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl">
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
              {/* 요약: 상태, 문제 제목, 시각 */}
              <SummaryCard detail={data} />
              {/* AI 피드백: 평가가 끝난 풀이에만 */}
              {isEvaluated(data.status) && <FeedbackCard submissionId={data.submissionId} />}
              {/* 공개 문제면 문제와 내 답안, 비공개면 잠금 안내 */}
              {data.isPublic ? (
                <>
                  <TextCard title="문제 상황" text={data.situation} />
                  <TextCard title="문제 요구사항" text={data.requirement} />
                  <TextCard title="내 답안" text={data.content} emptyText="작성한 답안이 없어요." />
                </>
              ) : (
                <MyPageCard>
                  <p className="flex items-center gap-3 text-sm text-muted">
                    <Lock aria-hidden="true" size={18} className="flex-none" />
                    비공개 문제는 문제 내용과 제출한 답안을 다시 볼 수 없어요.
                  </p>
                </MyPageCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// 맨 위 칸. 상태와 분야, 문제 제목, 시각, 상태 안내를 보여 준다
function SummaryCard({ detail }) {
  // 상태별 안내 문구
  const status = RESULT_STATUS[detail.status]

  // 마감 시각과 제출 시각. 제출하지 않았으면 마감만 남는다
  const times = [
    toDeadlineText(new Date(detail.deadlineAt)),
    detail.submittedAt && `${toFullDateText(new Date(detail.submittedAt))} 제출`,
  ].filter(Boolean)

  return (
    <MyPageCard>
      {/* 분야 칩 */}
      <div className="flex flex-wrap gap-1.5">
        {detail.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </div>
      {/* 기업명, 문제 제목, 시각 */}
      <p className="mt-3 text-[13px] font-bold text-muted">{detail.companyName}</p>
      <h3 className="mt-0.5 text-xl leading-snug font-extrabold tracking-tight break-keep">{detail.problemTitle}</h3>
      <p className="mt-1.5 text-[13px] text-muted tabular-nums">{times.join(' · ')}</p>

      {/* 상태 안내. 작성 중이면 이어서 푸는 링크 */}
      <div className="mt-4 border-t border-line pt-4 break-keep">
        <p className="text-[15px] font-extrabold">{status.title}</p>
        <p className="mt-1 text-sm text-muted">{status.description}</p>
        {detail.status === 'DRAFT' && (
          <Link
            to={submissionSolvePath(detail.submissionId)}
            className="mt-3 inline-block text-sm font-bold underline underline-offset-4"
          >
            이어서 풀기
          </Link>
        )}
      </div>
    </MyPageCard>
  )
}

// 글 한 칸. 문제 상황, 요구사항, 내 답안에 쓴다
function TextCard({ title, text, emptyText }) {
  return (
    <MyPageCard title={title}>
      {text ? (
        <Markdown className="text-[15px] leading-[1.78] wrap-anywhere text-label">{text}</Markdown>
      ) : (
        <p className="text-sm text-muted">{emptyText}</p>
      )}
    </MyPageCard>
  )
}
