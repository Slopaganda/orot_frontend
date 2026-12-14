import { CircleAlert, LoaderCircle, Lock } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'

// 상태마다 보여 줄 아이콘과 문구
const STATUS = {
  loading: { icon: LoaderCircle, title: '문제를 불러오고 있어요' },
  error: { icon: CircleAlert, title: '문제를 불러오지 못했어요', text: '잠시 후 다시 시도해 주세요.' },
  locked: { icon: Lock, title: '이미 게시한 문제는 수정할 수 없어요', text: '게시한 문제의 내용과 평가 기준은 바꿀 수 없어요.' },
}

// 입력 화면을 보여 줄 수 없을 때의 안내
// - status: 'loading' | 'error' | 'locked'
// - message: 서버가 알려 준 실패 이유. 있으면 기본 문구 대신 보여 준다
// - onRetry: [다시 시도], onExit: [홈으로]
export default function LoadStatus({ status, message, onRetry, onExit }) {
  const { icon: Icon, title, text } = STATUS[status]

  return (
    // col-span-2: 본문의 두 칸을 모두 차지한다
    <div role="status" className="col-span-2 flex flex-col items-center justify-center break-keep text-center">
      <Icon aria-hidden="true" size={44} strokeWidth={1.75} className={`text-muted ${status === 'loading' ? 'animate-spin' : ''}`} />
      <h2 className="mt-4 text-lg font-extrabold tracking-tight">{title}</h2>
      {text && <p className="mt-2 text-sm leading-6 text-muted">{message || text}</p>}

      {status !== 'loading' && (
        <div className="mt-5 flex gap-2">
          {status === 'error' && <Button onClick={onRetry}>다시 시도</Button>}
          <Button onClick={onExit} variant="outline">
            홈으로
          </Button>
        </div>
      )}
    </div>
  )
}
