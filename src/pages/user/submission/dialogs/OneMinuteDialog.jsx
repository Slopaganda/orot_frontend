import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import Notice from '../components/Notice.jsx'
import { formatRemaining } from '../utils/time.js'
import SubmitSummary from './SubmitSummary.jsx'

// 1분 남았을 때 한 번 뜨는 제출 권유 창
export default function OneMinuteDialog({ remaining, summary, submitting, error, onSubmit, onCancel }) {
  return (
    <ConfirmDialog
      id="one-minute-dialog"
      title="1분 남았어요. 지금 제출할까요?"
      description="시간이 지나면 제출할 수 없고 시간 초과로 처리돼요. 지금까지 쓴 내용 그대로 제출돼요."
      onCancel={onCancel}
    >
      <p className="text-[13px] font-bold text-error tabular-nums">남은 시간 {formatRemaining(remaining)}</p>
      <SubmitSummary {...summary} />
      <Notice lines={[<>제출하면 <b>풀이를 고칠 수 없어요.</b></>, '계속 쓰면 남은 시간 안에 직접 제출해야 해요.']} />

      {error && (
        <p role="alert" className="break-keep text-[13px] font-semibold text-error">
          {error}
        </p>
      )}

      <div className="mt-2 flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          계속 쓰기
        </Button>
        <Button onClick={onSubmit} disabled={summary.blank || submitting} className="flex-1">
          {submitting ? '제출하는 중…' : '이대로 제출'}
        </Button>
      </div>
    </ConfirmDialog>
  )
}
