import { Route, Routes } from 'react-router-dom'
import LandingPage from '../pages/landing/LandingPage.jsx'
import ProblemListPage from '../pages/user/problem/ProblemListPage.jsx'
import CorpDashboardPage from '../pages/corp/dashboard/CorpDashboardPage.jsx'
import ProblemFormPage from '../pages/corp/problem/ProblemFormPage.jsx'
import UserLoginPage from '../pages/user/login/UserLoginPage.jsx'
import CorpLoginPage from '../pages/corp/login/CorpLoginPage.jsx'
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
      <Route path="/problems" element={<ProblemListPage />} />

      {/* AI 연습 문제 */}
      <Route path="/practice" element={<PracticeStartPage />} />
      <Route path="/practice/problems/:practiceProblemId" element={<PracticeSolvePage />} />
      <Route path="/practice/submissions" element={<PracticeHistoryPage />} />
      <Route path="/practice/submissions/:practiceSubmissionId" element={<PracticeResultPage />} />

      {/* 기업 화면은 /corp 아래로 모음 */}
      <Route path="/corp">
        <Route path="login" element={<CorpLoginPage />} />
        <Route path="dashboard" element={<CorpDashboardPage />} />
        <Route path="problem/new" element={<ProblemFormPage />} />
        <Route path="problem/:problemId" element={<ProblemFormPage />} />
      </Route>
    </Routes>
  )
}
