import { lazy, Suspense } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import Message from '../../../components/ui/Message.jsx'
import { useSubmissionDetail } from '../../../hooks/useSubmission.js'
import AccountTab from './components/account/AccountTab.jsx'
import MyPageSidebar from './components/MyPageSidebar.jsx'
import { RESULT_STATUS } from './components/detail/detailStatus.js'
import DetailTab from './components/detail/DetailTab.jsx'
import DraftTab from './components/solutions/DraftTab.jsx'
import EvaluatedTab from './components/solutions/EvaluatedTab.jsx'
import SubmittedTab from './components/solutions/SubmittedTab.jsx'
import WaitingTab from './components/solutions/WaitingTab.jsx'
import { DEFAULT_TAB, findMenu } from './utils/menus.js'
const HexagonTab = lazy(() => import('./components/statistics/HexagonTab.jsx'))
const GrowthTab = lazy(() => import('./components/statistics/GrowthTab.jsx'))

// 마이페이지. 왼쪽 메뉴로 탭을 고르고, 탭은 주소의 ?tab= 에 담는다
export default function MyPage() {
  // 주소의 쿼리. 어떤 탭을 열지 읽는다
  const [searchParams] = useSearchParams()

  // /submissions/:submissionId로 들어왔을 때만 있다
  const { submissionId } = useParams()

  // 왼쪽 메뉴에서 고를 탭을 알려고 풀이 상태를 읽는다. 결과 화면과 같은 캐시를 쓴다
  const { data: submission } = useSubmissionDetail(submissionId)

  // 모르는 탭 값이면 기본 탭으로 취급한다
  const found = findMenu(searchParams.get('tab')) ?? findMenu(DEFAULT_TAB)

  // 그룹은 제목에, 아아템은 왼쪽 메뉴의 선택 표시와 탭 화면에 사용한다
  const { group, item } = found

  // 풀이 결과에서는 상태를 읽기 전까지 아무 메뉴도 선택하지 않는다
  const resultTab = submission && (RESULT_STATUS[submission.status]?.tab ?? 'draft')

  // 왼쪽 메뉴 : 본문 = 2.2 : 7.8. 왼쪽은 실무 문제 목록의 필터 패널과 너비가 같다
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(279px,2.2fr)_minmax(0,7.8fr)] lg:items-start lg:gap-8">
      {/* 풀이 결과는 좁은 화면에서 메뉴를 숨겨 바로 보이게 한다 */}
      <div className={submissionId ? 'hidden lg:block' : ''}>
        <MyPageSidebar currentTab={submissionId ? resultTab : item.tab} />
      </div>

      <main className="min-w-0">
        {/* 화면 제목 */}
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px]">
          {submissionId ? '실무 풀이 내역' : (group.title ?? item.label)}
        </h1>

        {/* 풀이 결과 또는 탭별 화면 */}
        <div className="mt-4">
          {submissionId ? (
            <DetailTab />
          ) : (
            <>
              {item.tab === 'account' && <AccountTab />}
              {item.tab === 'draft' && <DraftTab />}
              {item.tab === 'submitted' && <SubmittedTab />}
              {item.tab === 'waiting' && <WaitingTab />}
              {item.tab === 'evaluated' && <EvaluatedTab />}
              <Suspense fallback={<Message>역량 화면을 불러오는 중이에요.</Message>}>
                {item.tab === 'hexagon' && <HexagonTab />}
                {item.tab === 'growth' && <GrowthTab />}
              </Suspense>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
