import { Hexagon, ListChecks, Settings, UserRound } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { BACKDROP } from '../../../constants/backdrop.js'
import { useMyProfile } from '../../../hooks/useUser.js'
import ChangePasswordSection from '../../../components/ui/account/ChangePasswordSection.jsx'
import WithdrawSection from '../../../components/ui/account/WithdrawSection.jsx'
import EmailConsentSection from './components/EmailConsentSection.jsx'
import FieldHexagonSection from './components/FieldHexagonSection.jsx'
import ProfileForm from './components/ProfileForm.jsx'
import SolutionHistory from './components/SolutionHistory.jsx'
import { SECONDARY_BUTTON } from '../practice/utils/practiceStyle.js'

// 왼쪽 메뉴. value는 주소(?tab=solutions)에 남는 글자이고, 처음 들어오면 첫 메뉴를 보여 준다
const MENUS = [
  { value: 'profile', label: '내 정보', icon: UserRound },
  { value: 'solutions', label: '풀이 내역', icon: ListChecks },
  { value: 'hexagon', label: '분야 육각형', icon: Hexagon },
  { value: 'account', label: '계정 설정', icon: Settings },
]

// 왼쪽 메뉴 한 칸의 모양. 고른 칸은 진하게 채운다
const MENU_ITEM =
  'flex min-h-11 flex-none cursor-pointer items-center gap-2.5 rounded-full px-4 text-[15px] font-bold whitespace-nowrap transition ' +
  'active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:rounded-[14px]'

// 마이페이지 (/mypage). 왼쪽 메뉴로 내 정보·풀이 내역·분야 육각형 중 하나를 골라 오른쪽에 보여 준다
// 넓은 화면에서는 화면 높이에 맞추고, 오른쪽 칸 안에서만 스크롤한다. 좁은 화면에서는 메뉴가 위로 가고 평소처럼 스크롤한다
export default function MyPage() {
  const { data, isPending, isError, error, refetch } = useMyProfile()
  const status = error?.response?.status

  // 고른 메뉴. 주소에 남겨 새로고침하거나 뒤로 가도 그대로 보이게 한다. 모르는 값이면 첫 메뉴
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = MENUS.some(({ value }) => value === searchParams.get('tab')) ? searchParams.get('tab') : MENUS[0].value

  const changeTab = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value === MENUS[0].value) next.delete('tab')
    else next.set('tab', value)
    setSearchParams(next, { replace: true })
  }

  // 다시 조회가 404면(참여자 정보가 없어짐) 받아 두었던 프로필도 쓰지 않는다. 그 밖의 다시 조회 실패는 받아 둔 프로필을 계속 보여 준다
  const profile = status === 404 ? null : data

  return (
    // 헤더와 구조는 새 디자인 그대로 두고, 배경만 이전 마이페이지와 같은 푸른 회색(BACKDROP)으로 덮는다
    // 헤더가 본문 위에 겹쳐 있어서 min-h-svh로 화면 전체를 칠한다
    <div
      className="flex min-h-svh flex-col px-4.5 pt-24 pb-16 md:px-6 md:pt-32 lg:h-svh lg:px-8 lg:pt-28 lg:pb-8"
      style={{ background: BACKDROP }}
    >
      <div className="mx-auto flex w-full max-w-250 min-h-0 flex-1 flex-col gap-6 lg:flex-row lg:gap-10">
        {/* 왼쪽 메뉴. 좁은 화면에서는 위쪽에 가로로 늘어선다 */}
        <aside className="flex-none lg:w-52">
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px]">마이페이지</h1>
          <nav aria-label="마이페이지 메뉴" className="mt-5 flex gap-1.5 overflow-x-auto lg:mt-8 lg:flex-col">
            {MENUS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-current={tab === value ? 'page' : undefined}
                onClick={() => changeTab(value)}
                className={`${MENU_ITEM} ${tab === value ? 'bg-ink text-surface' : 'text-muted hover:bg-ink/5 hover:text-ink'}`}
              >
                <Icon aria-hidden="true" size={18} />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        {/* 오른쪽 내용. 넓은 화면에서는 남은 높이 안에서만 스크롤한다 */}
        <section
          aria-label={MENUS.find(({ value }) => value === tab).label}
          className="min-h-0 flex-1 lg:overflow-y-auto lg:pr-2"
        >
          {tab === 'profile' && (
            <div className="border-t border-ink/15">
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
          )}

          {/* 풀이 내역은 프로필과 따로 불러온다. 프로필 조회가 일시적으로 실패해도 내역은 보여 준다
              참여자 정보가 없는 계정(404)이면 내역도 없으니 안내만 한다 */}
          {tab === 'solutions' &&
            (status === 404 ? (
              <p className="border-t border-ink/15 py-10 text-[15px] font-semibold text-muted">
                내 정보를 찾을 수 없어요.
              </p>
            ) : (
              <SolutionHistory />
            ))}

          {tab === 'hexagon' && (
            <div className="border-t border-ink/15">
              <FieldHexagonSection />
            </div>
          )}

          {tab === 'account' && (
            <div className="flex flex-col gap-10 border-t border-ink/15 py-6">
              <ChangePasswordSection />
              <WithdrawSection />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
