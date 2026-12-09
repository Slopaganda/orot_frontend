import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LandingPage from './pages/landing/LandingPage.jsx'
import ProblemWritePage from './pages/corp/problem/ProblemWritePage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* 기업 화면은 /corp 아래로 모은다 */}
        <Route path="/corp">
          <Route path="problem/new" element={<ProblemWritePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
