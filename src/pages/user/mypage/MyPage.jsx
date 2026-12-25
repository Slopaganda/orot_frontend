import { lazy, Suspense } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router-dom'
import Message from '../../../components/ui/Message.jsx'
import PageHeading from '../../../components/ui/PageHeading.jsx'
import { useMyProfile } from '../../../hooks/useUser.js'
import { PATH } from '../../../constants/paths.js'
import { useSubmissionDetail } from '../../../hooks/useSubmission.js'
import AccountTab from './components/account/AccountTab.jsx'
import MyPageSidebar from './components/MyPageSidebar.jsx'
import { RESULT_STATUS } from './components/detail/detailStatus.js'
import EmailTransferTab from './components/contact/EmailTransferTab.jsx'
import DetailTab from './components/detail/DetailTab.jsx'
import HeadhuntTab from './components/headhunt/HeadhuntTab.jsx'
import OffersTab from './components/headhunt/OffersTab.jsx'
import PracticeDetailTab from './components/practice/PracticeDetailTab.jsx'
import PracticeTab from './components/practice/PracticeTab.jsx'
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

  // /submissions/:submissionId(실무 풀이)나 /practice/submissions/:practiceSubmissionId(연습 풀이)로 들어왔을 때만 있다
  const { submissionId, practiceSubmissionId } = useParams()

  // 맨 위 제목에 쓸 닉네임. 계정 관리 탭과 같은 캐시를 쓴다
  const { data: profile } = useMyProfile()

  // 왼쪽 메뉴에서 고를 탭을 알려고 풀이 상태를 읽는다. 결과 화면과 같은 캐시를 쓴다
  const { data: submission } = useSubmissionDetail(submissionId)

  // 모르는 탭 값이면 기본 탭으로 취급한다
  const found = findMenu(searchParams.get('tab')) ?? findMenu(DEFAULT_TAB)

  // 그룹은 제목에, 아아템은 왼쪽 메뉴의 선택 표시와 탭 화면에 사용한다
  const { group, item } = found

  // 풀이 결과에서는 상태를 읽기 전까지 아무 메뉴도 선택하지 않는다
  const resultTab = submission && (RESULT_STATUS[submission.status]?.tab ?? 'draft')

  // 이메일 전달 내역의 카드에서 연 상세인지. 그러면 상세를 보는 동안에도 그 메뉴를 선택해 둔다
  const isFromContact = useLocation().state?.from === `${PATH.MYPAGE}?tab=contact`
  const isDetail = Boolean(submissionId) || (item.tab === 'offers' && searchParams.has('offer'))
  const detailTab = submissionId ? resultTab : item.tab
  const sidebarTab = practiceSubmissionId ? 'practice' : isFromContact && isDetail ? 'contact' : detailTab

  // 왼쪽 메뉴 : 본문 = 2.2 : 7.8. 왼쪽은 실무 문제 목록의 필터 패널과 같은 비율이다
  return (
    <div>
      {/* PC: 두 칸 위의 줄. 내 닉네임이 들어간 제목이고(불러오기 전에는 마이페이지), 실무 문제 목록과 같은 높이에서 메뉴와 본문이 시작한다 */}
      <PageHeading
        title={profile ? `${profile.nickname}님의 마이페이지` : '마이페이지'}
        description="내 정보와 풀이 기록을 관리하고, 결과를 다시 확인해 보세요"
      />

      <div className="grid gap-6 lg:grid-cols-[2.2fr_7.8fr] lg:items-start lg:gap-8">
        {/* 풀이 결과는 좁은 화면에서 메뉴를 숨겨 바로 보이게 한다 */}
        {/* PC에서 메뉴가 남은 화면보다 길면, 화면 전체가 내려가지 않게 메뉴 안만 스크롤하고 스크롤 막대를 늘 보여 준다 */}
        <div
          className={`${submissionId || practiceSubmissionId ? 'hidden lg:block' : ''} scrollbar-card lg:[@media(min-height:30rem)]:max-h-[calc(100dvh-13.625rem)] lg:overflow-y-auto lg:overscroll-contain lg:rounded-[22px] lg:bg-surface lg:shadow-md lg:ring-1 lg:ring-ink/5`}
        >
          <MyPageSidebar currentTab={sidebarTab} />
        </div>

        <div className="min-w-0">
          {/* 화면 제목. PC는 맨 위 줄에 마이페이지가 있어서 좁은 화면에서만 항목 이름을 보여 준다 */}
          <h1 className="text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:hidden">
            {practiceSubmissionId ? '연습 기록' : submissionId ? '실무 풀이 내역' : (group.title ?? item.label)}
          </h1>

          {/* 풀이 결과 또는 탭별 화면 */}
          <div className="mt-4 lg:mt-0">
            {practiceSubmissionId ? (
              <PracticeDetailTab />
            ) : submissionId ? (
              <DetailTab />
            ) : (
              <>
                {item.tab === 'account' && <AccountTab />}
                {item.tab === 'contact' && <EmailTransferTab />}
                {item.tab === 'headhunt' && <HeadhuntTab />}
                {item.tab === 'offers' && <OffersTab />}
                {item.tab === 'draft' && <DraftTab />}
                {item.tab === 'submitted' && <SubmittedTab />}
                {item.tab === 'waiting' && <WaitingTab />}
                {item.tab === 'evaluated' && <EvaluatedTab />}
                {item.tab === 'practice' && <PracticeTab />}
                <Suspense fallback={<Message>역량 화면을 불러오는 중이에요.</Message>}>
                  {item.tab === 'hexagon' && <HexagonTab />}
                  {item.tab === 'growth' && <GrowthTab />}
                </Suspense>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
