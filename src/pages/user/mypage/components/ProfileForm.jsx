import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CircleAlert, Lock } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { INPUT_STYLE } from '../../../../components/ui/formStyles.js'
import { PATH } from '../../../../constants/paths.js'
import { useCheckNickname, useUpdateMyProfile } from '../../../../hooks/useUser.js'

// 서버 오류를 화면 문구로 바꾼다. 400은 서버 문구, 그 밖에는 기본 문구
function getErrorMessage(error) {
  const data = error?.response?.data
  if (data?.code === 'INVALID_INPUT' && data.message) return data.message
  if (data?.code === 'DUPLICATE_NICKNAME') return '이미 사용 중인 닉네임이에요. 다른 닉네임으로 확인해 주세요.'
  return '잠시 후 다시 시도해 주세요.'
}

// '내 정보' 칸. 이메일은 보기만 하고, 닉네임은 중복 확인을 통과해야 저장할 수 있다
// - profile: 내 프로필 응답 { email, nickname }
export default function ProfileForm({ profile }) {
  // 내가 고쳐 적은 닉네임. 아직 안 고쳤으면 null이고, 그동안은 서버의 최신 닉네임을 그대로 보여 준다
  // (다른 탭에서 바꾼 닉네임이 다시 조회로 들어오면 입력칸에도 반영된다)
  const [draft, setDraft] = useState(null)
  const nickname = draft ?? profile.nickname
  const check = useCheckNickname()
  const update = useUpdateMyProfile()

  const trimmed = nickname.trim()
  const isValidLength = trimmed.length >= 2 && trimmed.length <= 20
  const isChanged = trimmed !== profile.nickname

  // 확인한 뒤 닉네임을 고쳤다면 이전 결과는 쓰지 않는다. 저장해서 지금 닉네임과 같아졌을 때도 결과를 숨긴다
  const isChecked = isChanged && check.isSuccess && check.variables.nickname === trimmed
  const isAvailable = isChecked && check.data.available
  const canSave = isChanged && isValidLength && isAvailable && !update.isPending

  // 저장하다 로그인이 만료되면 로그인 화면으로 보낸다
  if (update.error?.response?.status === 401 || check.error?.response?.status === 401) {
    return <Navigate to={PATH.LOGIN} replace />
  }

  const handleChange = (e) => {
    setDraft(e.target.value)
    check.reset()
    update.reset()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canSave) return

    update.mutate(
      { nickname: trimmed },
      {
        // 저장했으면 고쳐 적은 값을 비워, 다시 서버의 닉네임을 따라가게 한다
        onSuccess: () => setDraft(null),
        // 확인한 사이 다른 사람이 같은 닉네임을 가져갔으면 다시 확인하게 한다
        onError: (error) => {
          if (error.response?.data?.code === 'DUPLICATE_NICKNAME') check.reset()
        },
      },
    )
  }

  return (
    <section className="mt-5 rounded-2xl border border-line bg-surface p-4 md:rounded-[18px] md:px-5.5 md:py-5">
      <h2 className="mb-4 text-base font-extrabold">내 정보</h2>

      <form onSubmit={handleSubmit} noValidate>
        {/* 이메일: 가입할 때 정한 값이라 고칠 수 없다 */}
        <p className="mb-2 text-[13px] font-bold text-label">이메일</p>
        <p className="flex min-h-[46px] items-center justify-between rounded-[10px] border border-line bg-canvas px-3.5 text-[14.5px] text-muted">
          <span className="min-w-0 truncate">{profile.email}</span>
          <Lock aria-hidden="true" size={16} className="flex-none" />
          <span className="sr-only">(수정할 수 없어요)</span>
        </p>

        <label htmlFor="profile-nickname" className="mb-2 mt-5 block text-[13px] font-bold text-label">
          닉네임
        </label>
        <div className="flex gap-2">
          <input
            id="profile-nickname"
            autoComplete="nickname"
            maxLength={20}
            placeholder="2~20자"
            value={nickname}
            readOnly={update.isPending}
            onChange={handleChange}
            aria-describedby="profile-nickname-help"
            className={INPUT_STYLE}
          />
          <Button
            onClick={() => check.mutate({ nickname: trimmed })}
            disabled={!isChanged || !isValidLength || check.isPending || update.isPending}
            variant="outline"
            className="min-w-[112px] whitespace-nowrap"
          >
            중복 확인
          </Button>
        </div>

        {/* 입력칸 아래 안내: 확인 결과 > 확인 실패 > 길이 안내 순서로 하나만 보인다 */}
        <div id="profile-nickname-help" className="mt-1.5 min-h-5 text-[12.5px] font-semibold">
          {isChecked ? (
            <p role="status" className={isAvailable ? 'text-success' : 'text-error'}>
              {isAvailable ? '✓ 사용할 수 있는 닉네임이에요' : '이미 사용 중인 닉네임이에요'}
            </p>
          ) : check.isError ? (
            <p role="alert" className="text-error">
              {getErrorMessage(check.error)}
            </p>
          ) : (
            isChanged && <p className="text-muted">2~20자로 적고 중복 확인을 눌러 주세요.</p>
          )}
        </div>

        {update.isError && (
          <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
            {getErrorMessage(update.error)}
          </NoticeBox>
        )}

        <div className="mt-4 flex items-center justify-end gap-3">
          {/* 저장 직후, 다시 고치기 전까지만 보인다 */}
          {update.isSuccess && !isChanged && (
            <p role="status" className="text-[13px] font-semibold text-success">
              닉네임을 바꿨어요.
            </p>
          )}
          <Button type="submit" disabled={!canSave}>
            {update.isPending ? '저장하는 중' : '저장하기'}
          </Button>
        </div>
      </form>
    </section>
  )
}
