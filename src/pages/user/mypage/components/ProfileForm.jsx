import { useState } from 'react'
import { CircleAlert } from 'lucide-react'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { useCheckNickname, useUpdateMyProfile } from '../../../../hooks/useUser.js'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../practice/utils/practiceStyle.js'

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
    <form onSubmit={handleSubmit} noValidate>
      {/* 이메일: 가입할 때 정한 값이라 고칠 수 없다 */}
      <div className="grid gap-x-6 gap-y-2 border-b border-ink/15 py-6 sm:grid-cols-[140px_1fr]">
        <p className="text-[14.5px] font-semibold text-muted">이메일</p>
        <p className="text-[16px] font-semibold break-all">
          {profile.email}
          <span className="sr-only">(수정할 수 없어요)</span>
        </p>
      </div>

      <div className="grid gap-x-6 gap-y-2 border-b border-ink/15 py-6 sm:grid-cols-[140px_1fr]">
        <label htmlFor="profile-nickname" className="text-[14.5px] font-semibold text-muted sm:pt-3">
          닉네임
        </label>
        <div>
          <div className="flex flex-wrap gap-2">
            <input
              id="profile-nickname"
              autoComplete="nickname"
              maxLength={20}
              placeholder="2~20자"
              value={nickname}
              readOnly={update.isPending}
              onChange={handleChange}
              aria-describedby="profile-nickname-help"
              className="min-h-11.5 w-full min-w-0 rounded-xl border border-ink/20 bg-surface px-3.5 text-[16px] font-semibold transition-colors outline-none placeholder:text-muted focus:border-ink focus:ring-3 focus:ring-ink/8 sm:w-auto sm:flex-1"
            />
            {/* 버튼은 닉네임을 고쳤을 때만 보인다 */}
            {isChanged && (
              <>
                <button
                  type="button"
                  onClick={() => check.mutate({ nickname: trimmed })}
                  disabled={!isValidLength || check.isPending || update.isPending}
                  className={`${SECONDARY_BUTTON} flex-1 sm:flex-none`}
                >
                  중복 확인
                </button>
                <button type="submit" disabled={!canSave} className={`${PRIMARY_BUTTON} flex-1 sm:flex-none`}>
                  {update.isPending ? '저장하는 중' : '저장하기'}
                </button>
              </>
            )}
          </div>

          {/* 입력칸 아래 안내: 저장 결과 > 확인 결과 > 확인 실패 > 길이 안내 순서로 하나만 보인다 */}
          <div id="profile-nickname-help" className="text-[13.5px] font-semibold *:mt-2.5">
            {update.isSuccess && !isChanged ? (
              <p role="status" className="text-success">
                닉네임을 바꿨어요.
              </p>
            ) : isChecked ? (
              <p role="status" className={isAvailable ? 'text-success' : 'text-error'}>
                {isAvailable ? '사용할 수 있는 닉네임이에요. 저장하기를 눌러 주세요.' : '이미 사용 중인 닉네임이에요.'}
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
        </div>
      </div>
    </form>
  )
}
