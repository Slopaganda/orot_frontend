import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'
import { useMyHeadhunt } from '../../../../hooks/useHeadhunt.js'
import { MENU_GROUPS } from '../utils/menus.js'
import WithdrawDialog from './withdraw/WithdrawDialog.jsx'

// 마이페이지 왼쪽 메뉴 바. 묶음마다 이름과 항목이 있고, 항목을 누르면 주소의 ?tab= 이 바뀐다
export default function MyPageSidebar({ currentTab }) {
  // 회원 탈퇴 창이 열려 있는지
  const [withdrawOpen, setWithdrawOpen] = useState(false)

  // 답변을 기다리는 제안 수. '받은 제안' 옆에 보여 준다
  const { data: headhunt } = useMyHeadhunt()
  const pendingOfferCount = headhunt?.pendingOfferCount ?? 0

  return (
    // PC에서는 메뉴를 감싸는 스크롤 칸이 테두리와 그림자를 그린다
    <aside
      aria-label="마이페이지 메뉴"
      className="rounded-[22px] bg-surface px-3.5 pt-3.5 pb-3 ring-ink/5 max-lg:shadow-md max-lg:ring-1"
    >
      {/* 메뉴 묶음. 첫 묶음을 뺀 나머지는 위에 구분선이 생긴다. PC에서는 큰 모니터에 메뉴가 다 들어오게 묶음 사이를 조금 좁힌다 */}
      {MENU_GROUPS.map(({ label, items }) => (
        <div key={label} className="border-line py-3 not-first:border-t lg:py-2">
          <p className="mb-1.5 ml-2 text-[12.5px] font-extrabold text-muted">{label}</p>
          <ul className="flex flex-col">
            {items.map(({ tab, label: itemLabel, icon: Icon }) => {
              // 지금 열려 있는 탭인지
              const active = tab === currentTab
              return (
                <li key={tab}>
                  {/* 선택된 항목은 파란 테두리와 연한 파란 배경 */}
                  <Link
                    to={`${PATH.MYPAGE}?tab=${tab}`}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-10 items-center gap-2.5 rounded-xl pr-3.5 pl-6 text-[15px] outline-ink focus-visible:outline-2 ${
                      active
                        ? 'bg-blue-bg font-extrabold text-ink ring-[1.5px] ring-blue-ink ring-inset'
                        : 'font-semibold text-ink/80 hover:bg-canvas'
                    }`}
                  >
                    {/* 선택된 항목의 아이콘만 파랗게 */}
                    <Icon aria-hidden="true" size={17} className={active ? 'text-blue-ink' : 'text-muted'} />
                    {itemLabel}
                    {/* 답변할 제안이 있을 때만 보이는 개수 */}
                    {tab === 'offers' && pendingOfferCount > 0 && (
                      <span className="ml-auto min-w-5 rounded-full bg-blue-ink px-1.5 text-center text-xs leading-5 font-extrabold text-surface tabular-nums">
                        <span className="sr-only">답변할 제안 </span>
                        {pendingOfferCount}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      {/* 메뉴 맨 아래의 회원 탈퇴. 누르면 확인 창이 열린다 */}
      <div className="mt-2 flex justify-center border-t border-line pt-2.5">
        <button
          type="button"
          onClick={() => setWithdrawOpen(true)}
          className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[13.5px] font-bold text-muted outline-ink hover:bg-canvas hover:text-ink focus-visible:outline-2"
        >
          <LogOut aria-hidden="true" size={15} />
          회원 탈퇴
        </button>
      </div>

      {/* 회원 탈퇴 창. 닫으면 입력한 값도 함께 지워진다 */}
      {withdrawOpen && <WithdrawDialog onClose={() => setWithdrawOpen(false)} />}
    </aside>
  )
}
