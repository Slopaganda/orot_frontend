import { useState } from 'react'
import { CircleAlert } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { pad } from '../../../../utils/date.js'
import { useMyEmailConsent, useUpdateMyEmailConsent } from '../../../../hooks/useUser.js'

// 서버가 주는 '2026-12-15T10:10:00' 모양의 시각을 '2026.12.15'로 바꾼다. 읽을 수 없으면 빈 글자
function formatDate(value) {
  const d = new Date(value)
  if (!value || Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`
}

// '이메일 제공 동의' 칸. 지금 동의했는지 보여 주고, 철회하거나 동의할 수 있다
// - email: 지금 계정의 이메일. 계정마다 동의 상태를 따로 불러온다
export default function EmailConsentSection({ email }) {
  const { data: consent, isPending, isError, refetch } = useMyEmailConsent(email)
  const update = useUpdateMyEmailConsent(email)
  // 철회 확인 창이 열려 있는지
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)

  // 철회·동의 요청. 성공하면 확인 창을 닫는다(동의는 창 없이 바로 보낸다)
  const changeConsent = (agreed) => {
    update.mutate({ agreed }, { onSuccess: () => setIsConfirmOpen(false) })
  }

  const openConfirm = () => {
    update.reset()
    setIsConfirmOpen(true)
  }

  // 확인 창 닫기. 보내는 중에는 닫지 않는다(결과를 놓치지 않게)
  const closeConfirm = () => {
    if (update.isPending) return
    update.reset()
    setIsConfirmOpen(false)
  }

  const agreedDate = consent?.agreed ? formatDate(consent.agreedAt) : ''

  return (
    <section className="mt-4 rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
      <h2 className="text-base font-extrabold">이메일 제공 동의</h2>
      <p className="mt-1.5 break-keep text-[13px] leading-5.5 text-muted">
        기업이 내 풀이를 보고 연락을 원하면, 동의한 경우에만 기업에 내 이메일이 전달돼요.
      </p>

      {isPending && <p className="mt-4 text-[13px] font-semibold text-muted">불러오는 중이에요.</p>}

      {/* 불러오지 못했을 때. 이미 받아 둔 상태가 있으면 그대로 보여 주고, 처음부터 없을 때만 안내한다 */}
      {isError && !consent && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p role="alert" className="text-[13px] font-semibold text-error">
            동의 상태를 불러오지 못했어요.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            다시 시도
          </Button>
        </div>
      )}

      {consent && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-canvas px-3.5 py-3">
          {/* 지금 상태: 동의함(동의한 날짜) / 동의하지 않음 */}
          <p role="status" className="flex flex-wrap items-center gap-2 text-[14px]">
            <span className={`font-extrabold ${consent.agreed ? 'text-success' : 'text-muted'}`}>
              {consent.agreed ? '동의함' : '동의하지 않음'}
            </span>
            {agreedDate && <span className="text-[12.5px] text-muted">{agreedDate} 동의</span>}
          </p>

          {/* 동의했으면 철회(확인 창을 먼저 띄운다), 동의하지 않았으면 동의(바로 보낸다). 처음부터 동의하지 않은 사람도 있어 '다시'를 붙이지 않는다 */}
          {consent.agreed ? (
            <Button variant="outline" size="sm" onClick={openConfirm} disabled={update.isPending}>
              동의 철회
            </Button>
          ) : (
            <Button size="sm" onClick={() => changeConsent(true)} disabled={update.isPending}>
              {update.isPending ? '보내는 중' : '동의하기'}
            </Button>
          )}
        </div>
      )}

      {/* 동의하다 실패했을 때. 철회 실패는 확인 창 안에 보인다 */}
      {update.isError && !isConfirmOpen && (
        <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
          동의 상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.
        </NoticeBox>
      )}

      {/* 바꾼 직후 결과 안내 */}
      {update.isSuccess && (
        <p role="status" className="mt-3 text-right text-[13px] font-semibold text-success">
          {update.data.agreed ? '이메일 제공에 동의했어요.' : '이메일 제공 동의를 철회했어요.'}
        </p>
      )}

      {isConfirmOpen && (
        <ConfirmDialog
          id="email-consent-dialog"
          title="이메일 제공 동의를 철회할까요?"
          description={'철회하면 이후 기업이 내 이메일을 받을 수 없어요.\n이미 기업에 전달된 이메일은 되돌릴 수 없어요.\n마이페이지에서 언제든 다시 동의할 수 있어요.'}
          onCancel={closeConfirm}
          dismissible={!update.isPending}
        >
          {update.isError && (
            <p role="alert" className="break-keep text-[13px] font-semibold text-error">
              철회하지 못했어요. 잠시 후 다시 시도해 주세요.
            </p>
          )}
          <Button onClick={() => changeConsent(false)} disabled={update.isPending}>
            {update.isPending ? '철회하는 중' : '철회하기'}
          </Button>
          <Button variant="text" onClick={closeConfirm} disabled={update.isPending}>
            취소
          </Button>
        </ConfirmDialog>
      )}
    </section>
  )
}
