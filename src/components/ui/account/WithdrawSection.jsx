import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useWithdraw } from '../../../hooks/useAccount.js'
import Button from '../Button.jsx'
import ConfirmDialog from '../ConfirmDialog.jsx'
import Input from '../Input.jsx'
import useAuthStore from '../../../stores/authStore.js'
import { getTokenSubject } from '../../../utils/jwt.js'

// 탈퇴 사유 최대 글자 수 (서버 규칙과 같다)
const MAX_REASON_LENGTH = 200

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'PASSWORD_MISMATCH') return '비밀번호가 맞지 않아요.'
  if (data?.code === 'INACTIVE_MEMBER') return '이미 탈퇴했거나 비활성화된 계정이에요.'
  if (data?.code === 'INVALID_INPUT') return data.message
  return '잠시 후 다시 시도해 주세요.'
}

// 회원 탈퇴 칸. 버튼을 누르면 확인 창이 열리고, 비밀번호를 한 번 더 입력해야 탈퇴된다
// 탈퇴가 끝난 뒤의 완료 창은 앱 전체의 WithdrawDoneDialog가 맡는다
function WithdrawForm() {
  const [isOpen, setIsOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [reason, setReason] = useState('')
  const withdraw = useWithdraw()

  // 입력을 고치면 이전 요청의 오류를 지운다. 보내는 중에는 지우지 않는다
  const clearResult = () => {
    if (withdraw.isError) withdraw.reset()
  }

  const open = () => {
    withdraw.reset()
    setIsOpen(true)
  }

  // 요청을 보내는 중에는 닫지 않는다. 닫을 때 입력한 비밀번호도 비운다
  const close = () => {
    if (withdraw.isPending) return
    setPassword('')
    setReason('')
    setIsOpen(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // 사유는 선택이라 비어 있으면 보내지 않는다
    withdraw.mutate({ password, reason: reason.trim() || undefined })
  }

  return (
    <section
      aria-labelledby="withdraw-title"
      className="rounded-[18px] border border-line bg-surface p-4 md:px-5.5 md:py-5"
    >
      {/* 설명은 왼쪽, 버튼은 오른쪽 끝에 둔다. 좁은 화면에서는 위아래로 쌓인다 */}
      <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between md:gap-4">
        <div>
          <h2 id="withdraw-title" className="text-lg font-extrabold tracking-[-0.02em]">
            회원 탈퇴
          </h2>
          <p className="mt-1.5 break-keep text-[13.5px] leading-6 text-muted">
            탈퇴하면 이 계정으로 더 이상 로그인할 수 없어요.
          </p>
        </div>
        <Button variant="dangerOutline" onClick={open} className="w-full flex-none md:w-40">
          탈퇴하기
        </Button>
      </div>

      {/* createPortal: 계정 설정 칸이 숨겨져도 창은 보이게 화면 맨 바깥에 그린다 */}
      {isOpen &&
        !withdraw.isSuccess &&
        createPortal(
          <ConfirmDialog
            id="withdraw-dialog"
            title="정말 탈퇴할까요?"
            description="비밀번호를 입력하면 바로 탈퇴돼요."
            onCancel={close}
            dismissible={!withdraw.isPending}
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label htmlFor="withdraw-password" className="mb-2 block text-[13px] font-bold text-label">
                  비밀번호
                </label>
                <Input
                  id="withdraw-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    clearResult()
                    setPassword(e.target.value)
                  }}
                />
              </div>

              <div>
                <label htmlFor="withdraw-reason" className="mb-2 block text-[13px] font-bold text-label">
                  탈퇴 사유 (선택)
                </label>
                <textarea
                  id="withdraw-reason"
                  rows={3}
                  maxLength={MAX_REASON_LENGTH}
                  value={reason}
                  onChange={(e) => {
                    clearResult()
                    setReason(e.target.value)
                  }}
                  className="w-full resize-none rounded-[10px] border border-field bg-surface px-3.5 py-3 text-[14.5px] outline-none focus:border-ink focus:ring-3 focus:ring-ink/8"
                />
                <p className="mt-1 text-right text-[12px] text-muted">
                  {reason.length}/{MAX_REASON_LENGTH}
                </p>
              </div>

              {withdraw.isError && (
                <p role="alert" className="text-[13px] text-error-ink">
                  {getErrorMessage(withdraw.error)}
                </p>
              )}

              <Button type="submit" variant="danger" disabled={password === '' || withdraw.isPending}>
                {withdraw.isPending ? '탈퇴하는 중...' : '탈퇴하기'}
              </Button>
              <Button variant="outline" onClick={close} disabled={withdraw.isPending}>
                취소
              </Button>
            </form>
          </ConfirmDialog>,
          document.body,
        )}
    </section>
  )
}

// 로그인한 계정이 바뀌면 입력하던 내용을 버리고 새로 만든다. 이전 계정의 비밀번호가 새 계정으로 나가지 않게 한다
export default function WithdrawSection() {
  const subject = useAuthStore((state) => getTokenSubject(state.accessToken))

  return <WithdrawForm key={subject} />
}
