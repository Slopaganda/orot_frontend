import { useState } from 'react'
import { ArrowLeft, Lock } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Badge from '../../../components/ui/Badge.jsx'
import Button from '../../../components/ui/Button.jsx'
import FieldChip from '../../../components/ui/FieldChip.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH, submissionSolvePath } from '../../../constants/paths.js'
import { useCancelSubmission, useSubmissionDetail } from '../../../hooks/useSubmission.js'
import { errorMessage } from '../../../utils/apiError.js'
import { toDeadlineText, toFullDateText } from '../../../utils/date.js'
import EvaluationResult from './components/EvaluationResult.jsx'
import Markdown from './components/Markdown.jsx'
import MyAttachments from './components/MyAttachments.jsx'
import CancelDialog from './dialogs/CancelDialog.jsx'
import CanceledDialog from './dialogs/CanceledDialog.jsx'
import { RESULT_STATUS, isEvaluated } from './utils/resultStatus.js'

const CARD = 'rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-ink/5 md:p-7'

// 실무 풀이 결과 (/submissions/:submissionId). 상태와 AI 피드백, 공개 문제면 문제와 제출한 답안을 보여 준다
export default function SubmissionResultPage() {
  const { submissionId } = useParams()
  const { data, isPending, isError, error, refetch } = useSubmissionDetail(submissionId)
  const notFound = error?.response?.status === 404

  return (
    <div className="mx-auto flex max-w-220 flex-col">
      <Link
        to={PATH.MYPAGE_SOLUTIONS}
        className="inline-flex min-h-9.5 items-center gap-1.5 self-start rounded-full bg-surface pr-3.5 pl-2.5 text-[13.5px] font-bold text-label shadow-sm ring-1 ring-ink/10"
      >
        <ArrowLeft size={16} aria-hidden="true" />내 풀이 내역
      </Link>

      {isPending && <Message>풀이를 불러오는 중이에요.</Message>}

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
        <div className="mt-4 flex flex-col gap-4">
          <ResultCard detail={data} />
          {data.isPublic ? (
            <>
              <TextCard title="문제 상황" text={data.situation} />
              <TextCard title="문제 요구사항" text={data.requirement} />
              <TextCard title="내 답안" text={data.content} emptyText="작성한 답안이 없어요." />
              {data.status !== 'CANCELED' && <MyAttachments submissionId={data.submissionId} />}
            </>
          ) : (
            <section className={`${CARD} flex items-center gap-3 text-sm text-muted`}>
              <Lock aria-hidden="true" size={18} className="flex-none" />
              비공개 문제는 문제 내용과 제출한 답안을 다시 볼 수 없어요.
            </section>
          )}
        </div>
      )}
    </div>
  )
}

function ResultCard({ detail }) {
  const status = RESULT_STATUS[detail.status]
  const times = [
    toDeadlineText(new Date(detail.deadlineAt)),
    detail.submittedAt && `${toFullDateText(new Date(detail.submittedAt))} 제출`,
  ].filter(Boolean)

  return (
    <section className={CARD}>
      <div className="flex flex-wrap gap-1.5">
        <Badge className={status.className}>{status.label}</Badge>
        {detail.fieldNames.map((name) => (
          <FieldChip key={name} name={name} />
        ))}
      </div>
      <p className="mt-3 text-[13.5px] font-bold text-muted">{detail.companyName}</p>
      <h1 className="mt-0.5 text-[22px] leading-[1.3] font-extrabold tracking-tight md:text-[26px]">
        {detail.problemTitle}
      </h1>
      <p className="mt-1.5 text-[13px] text-muted tabular-nums">{times.join(' · ')}</p>

      <div className="mt-5 rounded-2xl bg-canvas px-4 py-4">
        <h2 className="text-base font-extrabold">{status.title}</h2>
        <p className="mt-1 text-sm text-muted">{status.description}</p>
        {detail.status === 'DRAFT' && (
          <Link
            to={submissionSolvePath(detail.submissionId)}
            className="mt-3 inline-block text-sm font-bold underline underline-offset-4"
          >
            이어서 풀기
          </Link>
        )}
        <CancelButton detail={detail} />
      </div>
      {isEvaluated(detail.status) && <EvaluationResult submissionId={detail.submissionId} />}
    </section>
  )
}

// 작성 중이거나 제출한 풀이는 마감 전까지 취소할 수 있다
const cancelable = (detail) =>
  (detail.status === 'DRAFT' || detail.status === 'SUBMITTED') && new Date(detail.deadlineAt) > new Date()

// 제출 취소 버튼과 확인 창. 취소하면 완료 창을 띄우고, 닫으면 문제 목록으로 간다
// 취소 뒤 상태가 바뀌어 버튼이 사라져도 완료 창은 남도록 창은 늘 그린다
function CancelButton({ detail }) {
  const navigate = useNavigate()
  const cancel = useCancelSubmission()
  const [dialog, setDialog] = useState(null)
  const isPrivate = !detail.isPublic

  return (
    <>
      {cancelable(detail) && (
        <Button
          variant="dangerOutline"
          size="sm"
          className="mt-3 block"
          onClick={() => {
            cancel.reset()
            setDialog('confirm')
          }}
        >
          {detail.status === 'DRAFT' ? '풀이 취소' : '제출 취소'}
        </Button>
      )}
      {dialog === 'confirm' && (
        <CancelDialog
          isPrivate={isPrivate}
          keepLabel="닫기"
          canceling={cancel.isPending}
          error={cancel.error ? errorMessage(cancel.error, '취소하지 못했어요. 잠시 후 다시 시도해 주세요.') : ''}
          onConfirm={() => cancel.mutate(detail.submissionId, { onSuccess: () => setDialog('done') })}
          onCancel={() => !cancel.isPending && setDialog(null)}
        />
      )}
      {dialog === 'done' && <CanceledDialog isPrivate={isPrivate} onClose={() => navigate(PATH.PROBLEMS)} />}
    </>
  )
}

function TextCard({ title, text, emptyText }) {
  return (
    <section className={CARD}>
      <h2 className="text-[17px] font-extrabold tracking-tight">{title}</h2>
      {text ? (
        <Markdown className="mt-2.5 text-[15px] leading-[1.78] wrap-anywhere text-label">{text}</Markdown>
      ) : (
        <p className="mt-2.5 text-sm text-muted">{emptyText}</p>
      )}
    </section>
  )
}
