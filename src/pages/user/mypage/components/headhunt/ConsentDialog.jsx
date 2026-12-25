import { useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog.jsx'

// 동의할 내용
const CONSENT_ITEMS = [
  {
    title: '통과한 풀이가 보여요',
    // 풀이 종류마다 보이는 범위가 달라서 한 줄씩 나눠 보여 준다
    lines: ['연습 풀이: 문제, 답안, 채점 결과', '공개 실무 풀이: 문제, 답안 (마감 후)'],
  },
  {
    title: '내 닉네임이 보여요',
    description:
      '이메일은 보이지 않고 닉네임만 보여요. 답안에 이름이나 학교처럼 나를 알 수 있는 내용을 적으면 기업에도 그대로 보이니 한 번 확인해 주세요.',
  },
  {
    title: '제안을 수락하면 그 기업에 이메일이 전달돼요',
    description:
      '제안을 수락했을 때만 그 기업에 전달돼요. 다만 계정 관리에서 이메일 제공에 동의해 두면, 내가 통과한 실무 문제를 낸 기업은 제안을 보내지 않아도 이메일을 요청해 바로 받을 수 있어요.',
  },
]

// 포지션 제안 받기를 켜기 전의 동의 창. update는 켜기 요청의 상태다
export default function ConsentDialog({ update, onAgree, onClose }) {
  // 동의 칸을 눌렀는지. 눌러야 켤 수 있다
  const [isAgreed, setIsAgreed] = useState(false)

  return (
    <ConfirmDialog
      id="headhunt-consent-dialog"
      wide
      title="다른 기업도 내 풀이를 볼 수 있어요"
      description="제안을 받으려면 아래 내용에 동의해 주세요."
      dismissible={!update.isPending}
      onCancel={onClose}
    >
      <ul className="flex flex-col gap-3.5 rounded-2xl bg-canvas p-4.5 break-keep">
        {CONSENT_ITEMS.map(({ title, description, lines }) => (
          <li key={title}>
            <b className="block text-[14.5px] leading-6 font-bold">{title}</b>
            {description && <span className="block text-[13px] leading-5.5 text-muted">{description}</span>}
            {lines && (
              <ul className="list-disc pl-4.5 text-[13px] leading-5.5 text-muted">
                {lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-bold break-keep">
        <input
          type="checkbox"
          checked={isAgreed}
          onChange={(e) => setIsAgreed(e.target.checked)}
          className="size-5 flex-none cursor-pointer accent-ink"
        />
        기업이 내 닉네임과 통과한 풀이를 보는 데 동의해요
      </label>
      <p className="mb-2 text-[13px] break-keep text-muted">언제든 끌 수 있고, 끄는 즉시 기업에 보이지 않아요.</p>

      {update.isError && (
        <p role="alert" className="text-[13px] font-semibold break-keep text-error-ink">
          켜지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      <Button onClick={onAgree} disabled={!isAgreed || update.isPending}>
        {update.isPending ? '켜는 중' : '동의하고 켜기'}
      </Button>
      <Button variant="outline" onClick={onClose} disabled={update.isPending}>
        취소
      </Button>
    </ConfirmDialog>
  )
}
