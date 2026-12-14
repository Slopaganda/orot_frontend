import { Route, Routes } from 'react-router-dom'
import LandingPage from '../pages/landing/LandingPage.jsx'
import ProblemListPage from '../pages/user/problem/ProblemListPage.jsx'
import SubmissionEditPage from '../pages/user/submission/SubmissionEditPage.jsx'
import CorpDashboardPage from '../pages/corp/dashboard/CorpDashboardPage.jsx'
import ProblemFormPage from '../pages/corp/problem/ProblemFormPage.jsx'
import UserLoginPage from '../pages/user/login/UserLoginPage.jsx'
import CorpLoginPage from '../pages/corp/login/CorpLoginPage.jsx'

// 전체 화면 주소 모음
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      {/* 구직자 화면 */}
      <Route path="/login" element={<UserLoginPage />} />
      <Route path="/problems" element={<ProblemListPage />} />
      <Route path="/submissions/:submissionId/edit" element={<SubmissionEditPage />} />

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
