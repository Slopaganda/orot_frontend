import { useSearchParams } from 'react-router-dom'
import AccountTab from './components/account/AccountTab.jsx'
import MyPageSidebar from './components/MyPageSidebar.jsx'
import DraftTab from './components/solutions/DraftTab.jsx'
import EvaluatedTab from './components/solutions/EvaluatedTab.jsx'
import SubmittedTab from './components/solutions/SubmittedTab.jsx'
import WaitingTab from './components/solutions/WaitingTab.jsx'
import { DEFAULT_TAB, findMenu } from './utils/menus.js'

// 마이페이지. 왼쪽 메뉴로 탭을 고르고, 탭은 주소의 ?tab= 에 담는다
export default function MyPage() {
  // 주소의 쿼리. 어떤 탭을 열지 읽는다
  const [searchParams] = useSearchParams()

  // 모르는 탭 값이면 기본 탭으로 취급한다
  const found = findMenu(searchParams.get('tab')) ?? findMenu(DEFAULT_TAB)

  // 그룹은 제목에, 아아템은 왼쪽 메뉴의 선택 표시와 탭 화면에 사용한다
  const { group, item } = found

  // 왼쪽 메뉴 : 본문 = 2.2 : 7.8. 왼쪽은 실무 문제 목록의 필터 패널처럼 279px보다 좁아지지 않게 한다
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(279px,2.2fr)_minmax(0,7.8fr)] lg:items-start lg:gap-8">
      <MyPageSidebar currentTab={item.tab} />

      <main>
        {/* 화면 제목 */}
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px]">{group.title ?? item.label}</h1>

        {/* 탭별 화면 */}
        <div className="mt-4">
          {item.tab === 'account' && <AccountTab />}
          {item.tab === 'draft' && <DraftTab />}
          {item.tab === 'submitted' && <SubmittedTab />}
          {item.tab === 'waiting' && <WaitingTab />}
          {item.tab === 'evaluated' && <EvaluatedTab />}
        </div>
      </main>
    </div>
  )
}
