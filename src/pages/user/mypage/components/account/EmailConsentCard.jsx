import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog.jsx'
import NoticeBox from '../../../../../components/ui/NoticeBox.jsx'
import { useMyEmailConsent, useUpdateMyEmailConsent } from '../../../../../hooks/useUser.js'
import { pad } from '../../../../../utils/date.js'
import MyPageCard from '../MyPageCard.jsx'

// 서버가 주는 '2026-12-15T10:10:00' 모양의 시각을 '2026.12.15'로 바꾼다
function formatDate(value) {
  const d = new Date(value)
  if (!value || Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
}

// '이메일 제공 동의' 칸. 스위치로 동의 여부를 보여 주고, 켜면 바로 동의하고 끄면 확인 창을 먼저 띄운다
export default function EmailConsentCard({ email }) {
  // 내 이메일 제공 동의 상태 불러오기
  const { data: consent, isPending, isError, refetch } = useMyEmailConsent(email)

  // 동의·철회 요청. 보내는 중(isPending), 실패(isError), 성공(isSuccess)으로 아래 안내를 바꾼다
  const update = useUpdateMyEmailConsent(email)

  // 철회 확인 창이 열려 있는지
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  // 철회·동의 요청. 성공하면 확인 창을 닫는다(동의는 창 없이 바로 보낸다)
  const changeConsent = (agreed) => {
    update.mutate({ agreed }, { onSuccess: () => setIsConfirmOpen(false) })
  }

  // 스위치를 눌렀을 때. 동의 중이면 철회 확인 창을, 아니면 바로 동의를 보낸다
  const handleToggle = () => {
    if (!consent.agreed) {
      changeConsent(true)
      return
    }
    update.reset()
    setIsConfirmOpen(true)
  }

  // 확인 창 닫기. 보내는 중에는 닫지 않는다(결과를 놓치지 않게)
  const closeConfirm = () => {
    if (update.isPending) return
    update.reset()
    setIsConfirmOpen(false)
  }

  // 안내 문구에 쓸 동의한 날짜. 동의 중일 때만 있고, 동의하지 않았거나 시각을 읽을 수 없으면 빈 글자다
  const agreedDate = consent?.agreed ? formatDate(consent.agreedAt) : ''

  return (
    <MyPageCard compact>
      <div className="flex items-center gap-5">
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-extrabold">이메일 제공 동의</h3>
          <p className="mt-1.5 text-sm text-muted">
            AI 1차 평가를 통과한 풀이에 기업이 연락처를 요청하면, 가입 이메일을 전달해요.
          </p>
        </div>

        {/* 스위치: 상태를 불러오기 전에는 보이지 않는다 */}
        {consent && (
          <button
            type="button"
            role="switch"
            aria-checked={consent.agreed}
            aria-label="이메일 제공 동의"
            onClick={handleToggle}
            disabled={update.isPending}
            className={`relative h-7 w-12 flex-none cursor-pointer rounded-full outline-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-50 ${
              consent.agreed ? 'bg-success' : 'bg-muted/40'
            }`}
          >
            <span
              className={`absolute top-0.75 size-5.5 rounded-full bg-surface shadow-sm transition-[left] ${
                consent.agreed ? 'left-6.25' : 'left-0.75'
              }`}
            />
          </button>
        )}
      </div>

      {isPending && <p className="mt-3 text-sm font-semibold text-muted">불러오는 중이에요.</p>}

      {/* 불러오지 못했을 때. 이미 받아 둔 상태가 있으면 그대로 보여 주고, 처음부터 없을 때만 안내한다 */}
      {isError && !consent && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p role="alert" className="text-sm font-semibold text-error-ink">
            동의 상태를 불러오지 못했어요.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            다시 시도
          </Button>
        </div>
      )}

      {/* 동의하다 실패했을 때. 철회 실패는 확인 창 안에 보인다 */}
      {update.isError && !isConfirmOpen && (
        <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
          동의 상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.
        </NoticeBox>
      )}

      {/* 동의 상태 안내. 동의 중일 때만 보이고, 새로고침해도 언제 동의했는지 같은 문구가 남는다. 철회한 상태에는 안내가 없다 */}
      {consent?.agreed && (
        <p role="status" className="mt-3 text-[13.5px] font-semibold text-success-ink">
          {agreedDate ? `${agreedDate}에 ` : ''}이메일 제공에 동의했어요.
        </p>
      )}

      {isConfirmOpen && (
        <ConfirmDialog
          id="email-consent-dialog"
          title="이메일 제공 동의를 철회할까요?"
          description={'철회하면 이후 기업이 내 이메일을 받을 수 없어요.'}
          onCancel={closeConfirm}
          dismissible={!update.isPending}
        >
          {update.isError && (
            <p role="alert" className="text-[13px] font-semibold break-keep text-error-ink">
              철회하지 못했어요. 잠시 후 다시 시도해 주세요.
            </p>
          )}
          <Button onClick={() => changeConsent(false)} disabled={update.isPending}>
            {update.isPending ? '철회하는 중' : '철회하기'}
          </Button>
          <Button variant="outline" onClick={closeConfirm} disabled={update.isPending}>
            취소
          </Button>
        </ConfirmDialog>
      )}
    </MyPageCard>
  )
}
