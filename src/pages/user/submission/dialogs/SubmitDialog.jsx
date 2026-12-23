import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import Notice from '../components/Notice.jsx'
import SubmitSummary from './SubmitSummary.jsx'

const PRIVACY_LABEL = { EMAIL: '이메일', PHONE: '전화번호' }
const FIELD_LABEL = { content: '풀이', aiUsage: 'AI 활용 프롬프트' }

// 제출 확인 창. 개인정보 검사를 통과했을 때만 제출할 수 있고, 제출 중에는 닫히지 않는다
export default function SubmitDialog({
  summary,
  isPrivate,
  privacy,
  submitting,
  error,
  onRecheck,
  onSubmit,
  onCancel,
}) {
  const detected = privacy.data?.safe === false ? privacy.data.detected : []
  const empty = summary.blank
  const checked = !privacy.isPending && privacy.data?.safe === true

  return (
    <ConfirmDialog id="submit-dialog" title="이대로 제출할까요?" onCancel={onCancel} dismissible={!submitting}>
      <SubmitSummary {...summary} />

      {detected.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-error-line bg-error-bg px-3.5 py-3 text-[12.5px] leading-[1.6] text-error"
        >
          <p className="font-extrabold">개인정보로 보이는 내용이 있어요. 지우고 다시 제출해 주세요.</p>
          <ul className="mt-1 list-disc pl-5">
            {detected.map((item) => (
              <li key={`${item.field}-${item.position}`}>
                {FIELD_LABEL[item.field] ?? item.field} · {PRIVACY_LABEL[item.type] ?? item.type}{' '}
                <span className="font-mono">{item.excerpt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Notice
        lines={[
          <>제출하면 <b>풀이를 수정할 수 없어요.</b></>,
          isPrivate
            ? '마감 전까지 제출을 취소할 수 있지만, 취소하면 다시 참여할 수 없어요.'
            : '마감 전까지 제출을 취소하고 다시 도전할 수 있어요.',
          <>기업에는 이름 대신 <b>익명 번호</b>만 보여요.</>,
        ]}
      />

      {empty && <p className="text-[13px] font-semibold text-error">풀이를 써야 제출할 수 있어요.</p>}
      {privacy.isPending && <p className="text-[13px] text-muted">개인정보가 들어 있는지 확인하고 있어요…</p>}
      {privacy.isError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-error-line bg-error-bg px-3.5 py-2.5"
        >
          <p className="flex-1 break-keep text-[12.5px] font-semibold text-error">
            개인정보 검사를 하지 못했어요. 검사를 통과해야 제출할 수 있어요.
          </p>
          <Button variant="outline" onClick={onRecheck} className="flex-none">
            다시 검사
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="break-keep text-[13px] font-semibold text-error">
          {error}
        </p>
      )}

      <div className="mt-2 flex gap-2">
        <Button variant="outline" onClick={onCancel} disabled={submitting} className="flex-1">
          계속 쓰기
        </Button>
        <Button onClick={onSubmit} disabled={empty || !checked || submitting} className="flex-1">
          {submitting ? '제출하는 중…' : '제출하기'}
        </Button>
      </div>
    </ConfirmDialog>
  )
}
