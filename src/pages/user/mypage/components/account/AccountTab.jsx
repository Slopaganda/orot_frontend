import { Clock } from 'lucide-react'
import ChangePasswordSection from '../../../../../components/ui/account/ChangePasswordSection.jsx'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { useMyProfile } from '../../../../../hooks/useUser.js'
import { toFullDateText, toShortDateText } from '../../../../../utils/date.js'
import AccountInfoCard from './AccountInfoCard.jsx'
import EmailConsentCard from './EmailConsentCard.jsx'
import NicknameCard from './NicknameCard.jsx'
import PasswordCreateCard from './PasswordCreateCard.jsx'

// 서버가 주는 '2026-12-15T10:10:00' 모양의 시각을 정한 모양의 글자로 바꾼다. 읽을 수 없으면 빈 글자
function formatDateTime(value, format) {
  const date = new Date(value)
  return value && !Number.isNaN(date.getTime()) ? format(date) : ''
}

// 마이페이지 '계정 관리' 탭. 가입 정보, 닉네임, 비밀번호 변경, 이메일 제공 동의 네 칸을 보여 준다
export default function AccountTab() {
  // 내 프로필 불러오기
  const { data, isPending, isError, error, refetch } = useMyProfile()

  // 처음 불러오는 중
  if (isPending) return <Message>내 정보를 불러오는 중이에요.</Message>

  // 참여자 정보가 없는 계정(404)인지. 다시 불러와도 같은 결과라서 따로 가른다
  const notFound = error?.response?.status === 404

  // 불러오지 못했을 때. 받아 둔 프로필이 있으면 보여 주고, 처음부터 없거나 404면 안내만 한다
  if (isError && (!data || notFound)) {
    return (
      <Message>
        <p>{notFound ? '내 정보를 찾을 수 없어요.' : '내 정보를 불러오지 못했어요.'}</p>
        {!notFound && (
          <Button variant="outline" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        )}
      </Message>
    )
  }

  // 가입 일시
  const joinedText = formatDateTime(data.createdAt, toFullDateText)

  // 마지막 수정 시각
  const updatedText = formatDateTime(data.updatedAt, toShortDateText)

  return (
    // 넓은 화면에서는 남은 화면 높이(화면 - 헤더·제목 줄·여백 13.625rem)를 넘지 않게 하고, 넘치면 칸들만 스크롤한다
    <div className="flex flex-col rounded-[22px] bg-surface p-3 shadow-md ring-1 ring-ink/5 lg:max-h-[max(24rem,calc(100dvh-13.625rem))]">
      <div className="flex min-h-0 flex-col gap-3.5 rounded-[20px] bg-canvas p-5.5">
        {/* 제목 줄: 왼쪽에 제목, 오른쪽에 마지막 수정 시각(읽을 수 없으면 숨긴다) */}
        <div className="flex items-center justify-between gap-3 px-0.5">
          <h2 className="text-lg font-extrabold tracking-[-0.02em]">내 계정</h2>
          {updatedText && (
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-muted tabular-nums">
              <Clock aria-hidden="true" size={14} />
              마지막 수정 {updatedText}
            </p>
          )}
        </div>
        {/* 칸들. 제목 줄은 고정하고 이 안만 스크롤한다 */}
        <div className="flex min-h-0 flex-col gap-3.5 lg:overflow-y-auto lg:overscroll-contain lg:rounded-2xl">
          {/* 가입 정보: 이메일과 가입 일시를 보기만 한다 */}
          <AccountInfoCard email={data.email} joinedText={joinedText} />
          {/* 닉네임: 중복 확인 뒤 바꾼다 */}
          <NicknameCard profile={data} />
          {/* 비밀번호 변경: 기업 계정 화면과 같은 공용 칸. 비밀번호가 없는 회원에게는 만드는 방법을 안내한다 */}
          {data.hasPassword === false ? <PasswordCreateCard /> : <ChangePasswordSection compact />}
          {/* 이메일 제공 동의: 스위치로 동의·철회한다. 계정마다 상태를 따로 불러오려고 이메일을 넘긴다 */}
          <EmailConsentCard email={data.email} />
        </div>
      </div>
    </div>
  )
}
