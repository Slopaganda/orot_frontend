import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import Input from '../../../../../components/ui/Input.jsx'
import NoticeBox from '../../../../../components/ui/NoticeBox.jsx'
import { useCheckNickname, useUpdateMyProfile } from '../../../../../hooks/useUser.js'
import MyPageCard from '../MyPageCard.jsx'

// 닉네임 길이 제한
const MIN_LENGTH = 2
const MAX_LENGTH = 20

// 서버 오류를 화면 문구로 바꾼다. 400은 서버 문구, 중복은 안내 문구, 그 밖에는 기본 문구
function getErrorMessage(error) {
  const data = error?.response?.data
  if (data?.code === 'INVALID_INPUT' && data.message) return data.message
  if (data?.code === 'DUPLICATE_NICKNAME') return '이미 사용 중인 닉네임이에요. 다른 닉네임으로 확인해 주세요.'
  return '잠시 후 다시 시도해 주세요.'
}

// '닉네임' 칸. 닉네임을 고치면 버튼이 '중복 확인'이 되고, 사용할 수 있는 닉네임이면 '닉네임 변경'이 된다
export default function NicknameCard({ profile }) {
  // 내가 고쳐 적은 닉네임. 아직 안 고쳤으면 null이고
  const [draft, setDraft] = useState(null)

  // 입력칸에 보이는 닉네임. 고쳐 적은 값이 있으면 그것을, 없으면 서버의 닉네임을 쓴다
  const nickname = draft ?? profile.nickname

  // 닉네임 중복 확인 요청
  const check = useCheckNickname()

  // 닉네임 저장 요청
  const update = useUpdateMyProfile()

  // 앞뒤 공백을 뺀 닉네임
  const trimmed = nickname.trim()

  // 길이가 2~20자인지 확인
  const isValidLength = trimmed.length >= MIN_LENGTH && trimmed.length <= MAX_LENGTH

  // 지금 닉네임에서 고쳤는지. 고치지 않았으면 버튼을 누를 수 없다
  const isChanged = trimmed !== profile.nickname

  // 지금 적힌 닉네임으로 중복 확인을 마쳤는지
  const isChecked = isChanged && check.isSuccess && check.variables.nickname === trimmed

  // 확인 결과 사용할 수 있는 닉네임인지
  const isAvailable = isChecked && check.data.available

  // 버튼이 지금 할 일. 사용할 수 있다고 확인했으면 저장하고, 아니면 중복 확인을 한다
  const willSave = isAvailable

  // 확인이나 저장을 보내는 중인지. 보내는 동안은 버튼을 누를 수 없다
  const isBusy = check.isPending || update.isPending

  // 버튼을 누를 수 있는지. 닉네임을 고쳤고, 길이가 맞고, 보내는 중이 아닐 때만
  const canPress = isChanged && isValidLength && !isBusy

  // 입력칸을 고쳤을 때. 이전에 확인하거나 저장한 결과는 지운다
  const handleChange = (e) => {
    setDraft(e.target.value)
    check.reset()
    update.reset()
  }

  // 버튼을 눌렀을 때. 확인을 마치지 않았으면 중복 확인을, 마쳤으면 저장을 보낸다
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canPress) return

    if (!willSave) {
      check.mutate({ nickname: trimmed })
      return
    }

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

  // 버튼 글자
  const buttonLabel = update.isPending
    ? '변경하는 중'
    : check.isPending
      ? '확인하는 중'
      : willSave
        ? '닉네임 변경'
        : '중복 확인'

  return (
    <MyPageCard title="닉네임">
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-wrap gap-2.5">
          {/* 입력칸. 오른쪽 안에 지금 글자 수와 최대 글자 수를 보여 준다 */}
          <div className="relative min-w-0 flex-1 basis-60">
            <Input
              aria-label="닉네임"
              autoComplete="nickname"
              maxLength={MAX_LENGTH}
              value={nickname}
              readOnly={update.isPending}
              onChange={handleChange}
              aria-describedby="nickname-help"
              className="min-h-12 px-4.5 pr-18 text-[15px]"
            />
            <p
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-4.5 -translate-y-1/2 text-[12.5px] text-muted tabular-nums"
            >
              <b className={`font-extrabold ${isValidLength ? 'text-ink' : 'text-error-ink'}`}>{nickname.length}</b> /{' '}
              {MAX_LENGTH}
            </p>
          </div>
          {/* 닉네임을 고쳤을 때만 눌러 볼 수 있다 */}
          <Button type="submit" variant="outline" size="lg" disabled={!canPress} className="min-w-35">
            {buttonLabel}
          </Button>
        </div>

        {/* 입력칸 아래 안내. 저장 결과 > 확인 결과 > 확인 실패 > 길이 안내 순서로 하나만 보이고, 알릴 것이 없으면 아무것도 그리지 않는다 */}
        <div id="nickname-help" className="empty:hidden">
          {update.isSuccess && !isChanged ? (
            <p role="status" className="mt-2 px-0.5 text-[12.5px] font-semibold text-success-ink">
              닉네임을 변경하였습니다.
            </p>
          ) : isChecked ? (
            <p
              role="status"
              className={`mt-2 px-0.5 text-[12.5px] font-semibold ${isAvailable ? 'text-success-ink' : 'text-error-ink'}`}
            >
              {isAvailable ? '사용할 수 있는 닉네임이에요. 닉네임 변경을 눌러 주세요.' : '이미 사용 중인 닉네임이에요.'}
            </p>
          ) : check.isError ? (
            <p role="alert" className="mt-2 px-0.5 text-[12.5px] font-semibold text-error-ink">
              {getErrorMessage(check.error)}
            </p>
          ) : isChanged && !isValidLength ? (
            <p role="status" className="mt-2 px-0.5 text-[12.5px] font-semibold text-error-ink">
              {MIN_LENGTH}~{MAX_LENGTH}자로 적어 주세요.
            </p>
          ) : null}
        </div>

        {/* 저장에 실패했을 때 */}
        {update.isError && (
          <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
            {getErrorMessage(update.error)}
          </NoticeBox>
        )}
      </form>
    </MyPageCard>
  )
}
