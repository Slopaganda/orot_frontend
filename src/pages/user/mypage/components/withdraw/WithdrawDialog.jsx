import { useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog.jsx'
import Input from '../../../../../components/ui/Input.jsx'
import { useWithdraw } from '../../../../../hooks/useAccount.js'
import { useMyProfile } from '../../../../../hooks/useUser.js'
import { getSignupErrorMessage } from '../../../../../utils/signupError.js'
import WithdrawCodeField from './WithdrawCodeField.jsx'

// 탈퇴 사유 최대 글자 수 (서버 규칙과 같다)
const MAX_REASON_LENGTH = 200

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'PASSWORD_MISMATCH') return '비밀번호가 맞지 않아요.'
  if (data?.code === 'INACTIVE_MEMBER') return '이미 탈퇴했거나 비활성화된 계정이에요.'
  return getSignupErrorMessage(error)
}

// 회원 탈퇴 창. 비밀번호(없는 회원은 메일 인증번호)를 입력해야 탈퇴된다. 끝난 뒤의 완료 창은 앱 전체의 WithdrawDoneDialog가 맡는다
export default function WithdrawDialog({ onClose }) {
  // 입력한 비밀번호
  const [password, setPassword] = useState('')

  // 비밀번호가 없는 회원이 입력한 메일 인증번호
  const [code, setCode] = useState('')

  // 간편 로그인으로 가입해 비밀번호가 없는 회원인지
  const { data: profile, isError, isFetching, error, refetch } = useMyProfile()
  const needsCode = profile?.hasPassword === false

  // 확인 방법을 정할 수 있는지. 참여자 정보가 없는 계정(404)은 다시 불러도 같아서 비밀번호로 확인한다
  const isReady = Boolean(profile) || error?.response?.status === 404

  // 탈퇴 사유(선택)
  const [reason, setReason] = useState('')

  // 탈퇴 요청
  const withdraw = useWithdraw()

  // 입력을 고치면 이전 요청의 오류를 지운다. 보내는 중에는 지우지 않는다
  const clearResult = () => {
    if (withdraw.isError) withdraw.reset()
  }

  // 요청을 보내는 중이거나 탈퇴가 끝났으면 닫지 않는다
  const close = () => {
    if (withdraw.isPending || withdraw.isSuccess) return
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    // 사유는 선택이라 비어 있으면 보내지 않는다
    withdraw.mutate({ ...(needsCode ? { code } : { password }), reason: reason.trim() || undefined })
  }

  // 탈퇴가 끝나면 이 창은 지우고, 전역 완료 창이 이어서 뜬다
  if (withdraw.isSuccess) return null

  // 내 정보를 불러오는 중이거나 불러오지 못했을 때
  if (!isReady) {
    const isFailed = isError && !isFetching

    return (
      <ConfirmDialog
        id="withdraw-dialog"
        title="정말 탈퇴할까요?"
        description={isFailed ? '내 정보를 불러오지 못했어요.' : '내 정보를 불러오는 중이에요.'}
        onCancel={close}
      >
        {isFailed && <Button onClick={() => refetch()}>다시 불러오기</Button>}
        <Button variant="outline" onClick={close}>
          취소
        </Button>
      </ConfirmDialog>
    )
  }

  return (
    <ConfirmDialog
      id="withdraw-dialog"
      title="정말 탈퇴할까요?"
      description={`탈퇴하면 이 계정으로 더 이상 로그인할 수 없어요.\n${needsCode ? '메일로 받은 인증번호를' : '비밀번호를'} 입력하면 바로 탈퇴돼요.`}
      onCancel={close}
      dismissible={!withdraw.isPending}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* 본인 확인: 비밀번호, 비밀번호가 없으면 메일 인증번호 */}
        {needsCode ? (
          <WithdrawCodeField
            code={code}
            onCodeChange={(value) => {
              clearResult()
              setCode(value)
            }}
            disabled={withdraw.isPending}
          />
        ) : (
          <div>
            <label htmlFor="withdraw-password" className="mb-2 block text-[13px] font-bold text-label">
              비밀번호
            </label>
            <Input
              id="withdraw-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                clearResult()
                setPassword(event.target.value)
              }}
            />
          </div>
        )}

        {/* 탈퇴 사유와 글자 수 */}
        <div>
          <label htmlFor="withdraw-reason" className="mb-2 block text-[13px] font-bold text-label">
            탈퇴 사유 (선택)
          </label>
          <textarea
            id="withdraw-reason"
            rows={3}
            maxLength={MAX_REASON_LENGTH}
            value={reason}
            onChange={(event) => {
              clearResult()
              setReason(event.target.value)
            }}
            className="w-full resize-none rounded-[10px] border border-field bg-surface px-3.5 py-3 text-[14.5px] outline-none focus:border-ink focus:ring-3 focus:ring-ink/8"
          />
          <p className="mt-1 text-right text-[12px] text-muted">
            {reason.length}/{MAX_REASON_LENGTH}
          </p>
        </div>

        {/* 탈퇴에 실패했을 때 */}
        {withdraw.isError && (
          <p role="alert" className="text-[13px] text-error-ink">
            {getErrorMessage(withdraw.error)}
          </p>
        )}

        <Button
          type="submit"
          variant="danger"
          disabled={(needsCode ? code.length !== 6 : password === '') || withdraw.isPending}
        >
          {withdraw.isPending ? '탈퇴하는 중...' : '탈퇴하기'}
        </Button>
        <Button variant="outline" onClick={close} disabled={withdraw.isPending}>
          취소
        </Button>
      </form>
    </ConfirmDialog>
  )
}
