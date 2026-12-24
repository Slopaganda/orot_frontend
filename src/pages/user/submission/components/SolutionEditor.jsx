import { Lock } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import MarkdownEditor from '../../../../components/ui/MarkdownEditor.jsx'

const MAX_CONTENT_LENGTH = 20_000

// 풀이 입력칸: 마크다운 입력칸(글자 수는 오른쪽 아래, 풀이 취소는 이름 줄 오른쪽 끝). 카드가 남는 높이를 채우고, 입력칸이 그 안을 채운다
// lockedLabel이 있으면 이름 옆에 빨간 알약으로 보여 준다(제출·취소한 풀이)
export default function SolutionEditor({ value, onChange, readOnly, lockedLabel, canCancel, onCancel }) {
  return (
    <section
      aria-label="풀이"
      className="flex flex-1 flex-col rounded-[18px] border border-line bg-surface px-7.5 py-5.5"
    >
      <FieldLabel
        id="solution"
        title="풀이"
        tone="red"
        text={
          lockedLabel ? (
            <>
              <Lock aria-hidden="true" size={12} strokeWidth={2.4} />
              {lockedLabel}
            </>
          ) : undefined
        }
        right={
          <Button variant="dangerOutline" size="sm" onClick={onCancel} disabled={!canCancel}>
            풀이 취소
          </Button>
        }
      />

      <MarkdownEditor
        id="solution"
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        maxLength={MAX_CONTENT_LENGTH}
        placeholder="문제 분석, 원인, 개선안, 확인할 지표 순서로 써 보세요."
        className="min-h-80 flex-1"
        corner={
          <span className="text-[12.5px] text-muted tabular-nums">
            <b className="font-bold text-ink">{value.length.toLocaleString()}</b> /{' '}
            {MAX_CONTENT_LENGTH.toLocaleString()}자
          </span>
        }
      />
    </section>
  )
}
