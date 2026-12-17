import { useMyProfile } from '../../../hooks/useUser.js'
import EmailConsentSection from './components/EmailConsentSection.jsx'
import ProfileForm from './components/ProfileForm.jsx'
import { SECONDARY_BUTTON } from '../practice/utils/practiceStyle.js'

// 마이페이지 (/mypage). 내 정보(이메일, 닉네임)와 이메일 제공 동의를 보고 바꿀 수 있다
export default function MyPage() {
  const { data, isPending, isError, error, refetch } = useMyProfile()
  const status = error?.response?.status

  // 다시 조회가 404면(참여자 정보가 없어짐) 받아 두었던 프로필도 쓰지 않는다. 그 밖의 다시 조회 실패는 받아 둔 프로필을 계속 보여 준다
  const profile = status === 404 ? null : data

  return (
    // 공통 확인 창(ConfirmDialog)의 테두리도 크림색 바탕에 맞게 이 안에서만 바꾼다
    <div className="px-4.5 pt-24 pb-16 [--color-line:#E3DFD5] md:px-6 md:pt-32 lg:px-8">
      <div className="mx-auto max-w-170">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px]">마이페이지</h1>

        <div className="mt-8 border-t border-ink/15">
          {isPending && <p className="py-10 text-[15px] font-semibold text-muted">불러오는 중이에요.</p>}

          {isError && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-4 py-8">
              {/* 참여자 계정이 아니면 404가 온다. 다시 해도 같아서 버튼을 두지 않는다 */}
              <p className="text-[15px] font-semibold text-muted">
                {status === 404 ? '내 정보를 찾을 수 없어요.' : '내 정보를 불러오지 못했어요.'}
              </p>
              {status !== 404 && (
                <button type="button" onClick={() => refetch()} className={SECONDARY_BUTTON}>
                  다시 시도
                </button>
              )}
            </div>
          )}

          {/* 이메일이 바뀌면(다른 계정으로 바뀜) 입력칸과 중복 확인 결과를 새로 만든다. 앞 계정에서 고친 값이 새 계정에 저장되지 않게 */}
          {profile && <ProfileForm key={`profile-${profile.email}`} profile={profile} />}

          {/* 동의 상태는 계정(이메일)마다 따로 불러온다. 계정이 바뀌면 확인 창·결과 안내도 새로 만든다 */}
          {profile && <EmailConsentSection key={`consent-${profile.email}`} email={profile.email} />}
        </div>
      </div>
    </div>
  )
}
