import { Route, Routes } from 'react-router-dom'
import LandingPage from '../pages/landing/LandingPage.jsx'
import UserLayout from '../components/layout/UserLayout.jsx'
import UserLayoutV2 from '../components/layout/UserLayoutV2.jsx'
import CorpLayout from '../components/layout/CorpLayout.jsx'
import UserMainPage from '../pages/user/main/UserMainPage.jsx'
import ProblemDetailPage from '../pages/user/problem/ProblemDetailPage.jsx'
import ProblemListPage from '../pages/user/problem/ProblemListPage.jsx'
import SubmissionEditPage from '../pages/user/submission/SubmissionEditPage.jsx'
import CorpDashboardPage from '../pages/corp/dashboard/CorpDashboardPage.jsx'
import CompanyInfoPage from '../pages/corp/info/CompanyInfoPage.jsx'
import ProblemFormPage from '../pages/corp/problem/ProblemFormPage.jsx'
import UserLoginPage from '../pages/user/login/UserLoginPage.jsx'
import CorpLoginPage from '../pages/corp/login/CorpLoginPage.jsx'
import UserSignupPage from '../pages/user/signup/UserSignupPage.jsx'
import CorpSignupPage from '../pages/corp/signup/CorpSignupPage.jsx'
import MyPage from '../pages/user/mypage/MyPage.jsx'
import PracticeStartPage from '../pages/user/practice/PracticeStartPage.jsx'
import PracticeSolvePage from '../pages/user/practice/PracticeSolvePage.jsx'
import PracticeHistoryPage from '../pages/user/practice/PracticeHistoryPage.jsx'
import PracticeResultPage from '../pages/user/practice/PracticeResultPage.jsx'

// 전체 화면 주소 모음
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* 구직자 화면 */}
      <Route path="/login" element={<UserLoginPage />} />
      <Route path="/submissions/:submissionId/edit" element={<SubmissionEditPage />} />
      <Route path="/signup" element={<UserSignupPage />} />
      {/* 새 헤더가 있는 유저 화면. */}
      <Route element={<UserLayoutV2 />}>
        <Route path="/main" element={<UserMainPage />} />
      </Route>
      {/* 헤더가 있는 유저 화면. */}
      <Route element={<UserLayout />}>
        <Route path="/problems" element={<ProblemListPage />} />
        <Route path="/problems/:problemId" element={<ProblemDetailPage />} />
        <Route path="/mypage" element={<MyPage />} />
        {/* AI 연습 문제 */}
        <Route path="/practice" element={<PracticeStartPage />} />
        <Route path="/practice/problems/:practiceProblemId" element={<PracticeSolvePage />} />
        <Route path="/practice/submissions" element={<PracticeHistoryPage />} />
        <Route path="/practice/submissions/:practiceSubmissionId" element={<PracticeResultPage />} />
      </Route>

      {/* 기업 화면 */}
      <Route path="/corp">
        <Route path="login" element={<CorpLoginPage />} />
        <Route path="signup" element={<CorpSignupPage />} />
        {/* 헤더가 있는 기업 화면. */}
        <Route element={<CorpLayout />}>
          <Route path="dashboard" element={<CorpDashboardPage />} />
          <Route path="info" element={<CompanyInfoPage />} />
        </Route>
        <Route path="problem/new" element={<ProblemFormPage />} />
        <Route path="problem/:problemId" element={<ProblemFormPage />} />
      </Route>
    </Routes>
  )
}
