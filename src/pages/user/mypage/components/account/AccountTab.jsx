import { Clock } from 'lucide-react'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { useMyProfile } from '../../../../../hooks/useUser.js'
import { toFullDateText, toShortDateText } from '../../../../../utils/date.js'
import AccountInfoCard from './AccountInfoCard.jsx'
import EmailConsentCard from './EmailConsentCard.jsx'
import NicknameCard from './NicknameCard.jsx'

// 서버가 주는 '2026-12-15T10:10:00' 모양의 시각을 정한 모양의 글자로 바꾼다. 읽을 수 없으면 빈 글자
// - value: 서버의 시각, format: Date를 글자로 바꾸는 함수(toFullDateText 등)
function formatDateTime(value, format) {
  const date = new Date(value)
  return value && !Number.isNaN(date.getTime()) ? format(date) : ''
}

// 마이페이지 '계정 관리' 탭. 가입 정보, 닉네임, 이메일 제공 동의 세 칸을 보여 준다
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
    <div className="rounded-[26px] bg-surface p-3 shadow-[0_30px_70px_rgba(30,47,102,0.1)] ring-1 ring-ink/5">
      <div className="flex flex-col gap-3.5 rounded-[20px] bg-canvas p-5.5">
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
        {/* 가입 정보: 이메일과 가입 일시를 보기만 한다 */}
        <AccountInfoCard email={data.email} joinedText={joinedText} />
        {/* 닉네임: 중복 확인 뒤 바꾼다 */}
        <NicknameCard profile={data} />
        {/* 이메일 제공 동의: 스위치로 동의·철회한다. 계정마다 상태를 따로 불러오려고 이메일을 넘긴다 */}
        <EmailConsentCard email={data.email} />
      </div>
    </div>
  )
}
