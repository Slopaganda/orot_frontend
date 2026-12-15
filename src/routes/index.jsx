import { Navigate, Route, Routes } from 'react-router-dom'
import UserLayout from '../components/layout/UserLayout.jsx'
import CorpLayout from '../components/layout/CorpLayout.jsx'
import LandingPage from '../pages/landing/LandingPage.jsx'
import NotFoundPage from '../pages/common/NotFoundPage.jsx'
import UserLoginPage from '../pages/user/login/UserLoginPage.jsx'
import UserSignupPage from '../pages/user/signup/UserSignupPage.jsx'
import SubmissionEditPage from '../pages/user/submission/SubmissionEditPage.jsx'
import UserMainPage from '../pages/user/main/UserMainPage.jsx'
import ProblemListPage from '../pages/user/problem/ProblemListPage.jsx'
import ProblemDetailPage from '../pages/user/problem/ProblemDetailPage.jsx'
import PracticeStartPage from '../pages/user/practice/PracticeStartPage.jsx'
import PracticeSolvePage from '../pages/user/practice/PracticeSolvePage.jsx'
import PracticeHistoryPage from '../pages/user/practice/PracticeHistoryPage.jsx'
import PracticeResultPage from '../pages/user/practice/PracticeResultPage.jsx'
import MyPage from '../pages/user/mypage/MyPage.jsx'
import CorpLoginPage from '../pages/corp/login/CorpLoginPage.jsx'
import CorpSignupPage from '../pages/corp/signup/CorpSignupPage.jsx'
import CorpDashboardPage from '../pages/corp/dashboard/CorpDashboardPage.jsx'
import CompanyInfoPage from '../pages/corp/info/CompanyInfoPage.jsx'
import ProblemFormPage from '../pages/corp/problem/ProblemFormPage.jsx'

export default function AppRoutes() {
  return (
    <Routes>
      {/* 공통 */}
      <Route path="/" element={<LandingPage />} />

      {/* 구직자 */}
      <Route path="/">
        {/* 로그인·회원가입 */}
        <Route path="login" element={<UserLoginPage />} />
        <Route path="signup" element={<UserSignupPage />} />
        {/* 실무 문제 풀이 */}
        <Route path="submissions/:submissionId/edit" element={<SubmissionEditPage />} />
        {/* 헤더가 있는 화면 */}
        <Route element={<UserLayout />}>
          {/* 구직자 메인 */}
          <Route path="main" element={<UserMainPage />} />
          {/* 실무 문제 */}
          <Route path="problems" element={<ProblemListPage />} />
          <Route path="problems/:problemId" element={<ProblemDetailPage />} />
          {/* AI 연습 문제 */}
          <Route path="practice" element={<PracticeStartPage />} />
          <Route path="practice/problems/:practiceProblemId" element={<PracticeSolvePage />} />
          <Route path="practice/submissions" element={<PracticeHistoryPage />} />
          <Route path="practice/submissions/:practiceSubmissionId" element={<PracticeResultPage />} />
          {/* 마이페이지 */}
          <Route path="mypage" element={<MyPage />} />
        </Route>
      </Route>

      {/* 기업 */}
      <Route path="/corp">
        {/* 기본 화면(index) */}
        <Route index element={<Navigate to="dashboard" replace />} />
        {/* 로그인·회원가입 */}
        <Route path="login" element={<CorpLoginPage />} />
        <Route path="signup" element={<CorpSignupPage />} />
        {/* 실무 문제 출제 */}
        <Route path="problem/new" element={<ProblemFormPage />} />
        <Route path="problem/:problemId" element={<ProblemFormPage />} />
        {/* 헤더가 있는 화면 */}
        <Route element={<CorpLayout />}>
          {/* 기업 메인 */}
          <Route path="dashboard" element={<CorpDashboardPage />} />
          {/* 기업 정보 */}
          <Route path="info" element={<CompanyInfoPage />} />
        </Route>
      </Route>

      {/* 위에 없는 모든 주소 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
