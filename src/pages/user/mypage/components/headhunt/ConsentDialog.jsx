import { useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog.jsx'

// 동의할 내용
const CONSENT_ITEMS = [
  {
    title: '통과한 풀이가 보여요',
    description: '연습 풀이는 문제, 답안, 채점 결과까지, 공개 실무 풀이는 문제가 마감된 뒤부터 문제와 답안이 보여요.',
  },
  {
    title: '내 닉네임이 보여요',
    description:
      '이름과 이메일은 보이지 않아요. 답안에 적은 이메일과 휴대폰 번호는 가려지지만, 이름이나 학교는 그대로 보이니 확인해 주세요.',
  },
  {
    title: '제안을 수락하면 그 기업에 이메일이 가요',
    description:
      '거절하거나 답하지 않은 제안으로는 가지 않아요. 이메일 제공 동의를 켜 두면, 내가 통과한 실무 문제를 낸 기업은 제안과 상관없이 이메일을 요청해 받을 수 있어요.',
  },
]

// 포지션 제안 받기를 켜기 전의 동의 창. update는 켜기 요청의 상태다
export default function ConsentDialog({ update, onAgree, onClose }) {
  // 동의 칸을 눌렀는지. 눌러야 켤 수 있다
  const [isAgreed, setIsAgreed] = useState(false)

  return (
    <ConfirmDialog
      id="headhunt-consent-dialog"
      title="다른 기업도 내 풀이를 볼 수 있어요"
      description="제안을 받으려면 아래 내용에 동의해 주세요."
      dismissible={!update.isPending}
      onCancel={onClose}
    >
      <ul className="flex flex-col gap-3.5 rounded-2xl bg-canvas p-4.5 break-keep">
        {CONSENT_ITEMS.map(({ title, description }) => (
          <li key={title}>
            <b className="block text-[14.5px] leading-6 font-bold">{title}</b>
            <span className="block text-[13px] leading-5.5 text-muted">{description}</span>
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
      <p className="mb-2 text-[13px] break-keep text-muted">언제든 끌 수 있고, 끄면 바로 보이지 않아요.</p>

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
