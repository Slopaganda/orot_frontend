import { Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from '../landing/LandingPage.jsx'
import UserLayout from '../components/layout/UserLayout.jsx'
import UserLayoutV2 from '../components/layout/UserLayoutV2.jsx'
import CorpLayout from '../components/layout/CorpLayout.jsx'
import UserMainPage from '../pages/user/main/UserMainPage.jsx'
import ProblemDetailPage from '../pages/user/problem/ProblemDetailPage.jsx'
import ProblemListPage from '../pages/user/problem/ProblemListPage.jsx'
import CorpMainPage from '../pages/corp/main/CorpMainPage.jsx'
import CompanyInfoPage from '../pages/corp/info/CompanyInfoPage.jsx'
import ProblemFormPage from '../pages/corp/problem/ProblemFormPage.jsx'
import CorpProblemListPage from '../pages/corp/manage/ProblemListPage.jsx'
import CorpProblemStatusPage from '../pages/corp/manage/ProblemStatusPage.jsx'
import CorpProblemDetailPage from '../pages/corp/manage/ProblemDetailPage.jsx'
import AnswerDetailPage from '../pages/corp/answer/AnswerDetailPage.jsx'
import AnswerListPage from '../pages/corp/answer/AnswerListPage.jsx'
import UserLoginPage from '../pages/user/login/UserLoginPage.jsx'
import CorpLoginPage from '../pages/corp/login/CorpLoginPage.jsx'
import UserSignupPage from '../pages/user/signup/UserSignupPage.jsx'
import CorpSignupPage from '../pages/corp/signup/CorpSignupPage.jsx'
import ForgotPasswordPage from '../pages/user/password/ForgotPasswordPage.jsx'
import ResetPasswordPage from '../pages/user/password/ResetPasswordPage.jsx'
import MyPage from '../pages/user/mypage/MyPage.jsx'
import PracticeStartPage from '../pages/user/practice/PracticeStartPage.jsx'
import PracticeSolvePage from '../pages/user/practice/PracticeSolvePage.jsx'
import PracticeHistoryPage from '../pages/user/practice/PracticeHistoryPage.jsx'
import PracticeResultPage from '../pages/user/practice/PracticeResultPage.jsx'
import VillagePage from '../pages/user/village/VillagePage.jsx'
import ForbiddenBoundary from '../components/ui/guard/ForbiddenBoundary.jsx'
import RequireRole from './RequireRole.jsx'
import AdminLayout from '../components/layout/AdminLayout.jsx'
import AdminEmptyPage from '../pages/admin/empty/AdminEmptyPage.jsx'
import AdminLoginPage from '../pages/admin/login/AdminLoginPage.jsx'
import { PATH } from '../constants/paths.js'
import SubmissionSolvePage from '../pages/user/submission/SubmissionSolvePage.jsx'
import SubmissionResultPage from '../pages/user/submission/SubmissionResultPage.jsx'
import CompanyApprovalPage from '../pages/admin/companies/CompanyApprovalPage.jsx'
import EvaluationPage from '../pages/admin/evaluations/EvaluationPage.jsx'
import PracticeListPage from '../pages/admin/practice/PracticeListPage.jsx'
import PracticeReviewPage from '../pages/admin/practice/PracticeReviewPage.jsx'
import MemberPage from '../pages/admin/members/MemberPage.jsx'

// 전체 화면 주소 모음
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/landing" element={<LandingPage />} />

      {/* 구직자 화면 */}
      <Route path="/login" element={<UserLoginPage />} />
      <Route path="/signup" element={<UserSignupPage />} />
      {/* 개인·기업 회원이 함께 쓰는 비밀번호 재설정 */}
      <Route path={PATH.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
      <Route path={PATH.RESET_PASSWORD} element={<ResetPasswordPage />} />

      {/* 새 헤더가 있는 구직자 화면. 로그인하지 않아도 들어올 수 있다 */}
      <Route element={<UserLayoutV2 />}>
        <Route index element={<UserMainPage />} />
        {/* 로그인한 구직자만 들어올 수 있는 화면 */}
        <Route element={<RequireRole role="USER" />}>
          <Route path="/practice" element={<PracticeStartPage />} />
          <Route path="/practice/problems/:practiceProblemId" element={<PracticeSolvePage />} />
          <Route path="/practice/submissions" element={<PracticeHistoryPage />} />
          <Route path="/practice/submissions/:practiceSubmissionId" element={<PracticeResultPage />} />
          <Route path="/mypage" element={<MyPage />} />
        </Route>
      </Route>

      {/* 헤더가 있는 구직자 화면 */}
      <Route element={<UserLayout />}>
        {/* 로그인하지 않아도 들어올 수 있는 화면 */}
        <Route path="/problems" element={<ProblemListPage />} />
        {/* 로그인한 구직자만 들어올 수 있는 화면 */}
        <Route element={<RequireRole role="USER" />}>
          <Route path="/problems/:problemId" element={<ProblemDetailPage />} />
          <Route path="/submissions/:submissionId" element={<SubmissionResultPage />} />
        </Route>
      </Route>

      {/* 헤더가 없는 구직자 화면. 로그인한 구직자만 들어올 수 있다 */}
      <Route element={<RequireRole role="USER" />}>
        {/* 풀이 작성 페이지 */}
        <Route
          path="/submissions/:submissionId/solve"
          element={
            <ForbiddenBoundary fullScreen>
              <SubmissionSolvePage />
            </ForbiddenBoundary>
          }
        />
        {/* 내 마을 페이지 */}
        <Route
          path={PATH.VILLAGE}
          element={
            <ForbiddenBoundary fullScreen>
              <VillagePage />
            </ForbiddenBoundary>
          }
        />
      </Route>

      {/* 기업 화면 */}
      <Route path="/corp">
        <Route path="login" element={<CorpLoginPage />} />
        <Route path="signup" element={<CorpSignupPage />} />

        {/* 로그인한 기업만 들어올 수 있는 화면 */}
        <Route element={<RequireRole role="COMPANY" />}>
          {/* 기업 홈. 우주 배경을 화면 가득 채우려고 공통 헤더를 화면이 직접 둔다 */}
          <Route
            index
            element={
              <ForbiddenBoundary fullScreen>
                <CorpMainPage />
              </ForbiddenBoundary>
            }
          />

          {/* 헤더가 있는 기업 화면 */}
          <Route element={<CorpLayout />}>
            <Route path="info" element={<CompanyInfoPage />} />
            <Route path="problem" element={<CorpProblemListPage />} />
            <Route path="problem/list/:status" element={<CorpProblemStatusPage />} />
            <Route path="problem/:problemId/view" element={<CorpProblemDetailPage />} />
            <Route path="answer" element={<AnswerListPage />} />
            <Route path="answer/:problemId" element={<AnswerDetailPage />} />
          </Route>

          {/* 헤더가 없는 기업 화면 */}
          <Route
            path="problem/new"
            element={
              <ForbiddenBoundary fullScreen>
                <ProblemFormPage />
              </ForbiddenBoundary>
            }
          />
          <Route
            path="problem/:problemId"
            element={
              <ForbiddenBoundary fullScreen>
                <ProblemFormPage />
              </ForbiddenBoundary>
            }
          />
        </Route>
      </Route>

      {/* 관리자 화면 */}
      <Route path="/admin">
        <Route path="login" element={<AdminLoginPage />} />

        {/* 로그인한 관리자만 들어올 수 있는 화면 */}
        <Route element={<RequireRole role="ADMIN" />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to={PATH.ADMIN_COMPANIES} replace />} />
            <Route path="companies" element={<CompanyApprovalPage />} />
            <Route path="evaluations" element={<EvaluationPage />} />
            <Route path="practice-problems" element={<PracticeListPage />} />
            <Route path="practice-problems/:practiceProblemId" element={<PracticeReviewPage />} />
            <Route path="members" element={<MemberPage />} />
            <Route path="reports" element={<AdminEmptyPage title="신고" />} />
            <Route path="stats" element={<AdminEmptyPage title="통계" />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
