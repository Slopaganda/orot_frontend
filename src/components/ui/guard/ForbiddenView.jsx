import { Lock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PATH } from '../../../constants/paths.js'
import { HOME_PATH } from '../../../constants/role.js'
import useAuthStore from '../../../stores/authStore.js'
import Button from '../Button.jsx'

// 접근할 수 없는 페이지 안내. 서버가 403(ACCESS_DENIED)을 던질 때 보여 준다
// - fullScreen: 헤더가 없는 화면에서 화면 전체에 가운데 정렬로 보여 줄 때
export default function ForbiddenView({ fullScreen = false }) {
  // 화면을 이동하는 함수
  const navigate = useNavigate()

  // 로그인한 사람의 역할. 홈 주소를 고를 때 쓴다
  const myRole = useAuthStore((state) => state.role)

  // 안내 아래 [홈으로] 버튼이 가는 곳. 역할을 모르면 구직자 메인
  const homePath = HOME_PATH[myRole] ?? PATH.HOME

  return (
    // fullScreen이면 화면 전체, 아니면 헤더 아래 본문 가운데에 놓는다
    <div
      role="alert"
      className={`flex flex-col items-center justify-center break-keep text-center ${fullScreen ? 'min-h-screen bg-canvas px-6 font-sans text-ink' : 'py-24'}`}
    >
      <Lock aria-hidden="true" size={44} strokeWidth={1.75} className="text-muted" />
      <h2 className="mt-4 text-lg font-extrabold tracking-tight">접근할 수 없는 페이지예요</h2>
      <p className="mt-2 text-sm leading-6 text-muted">이 페이지를 볼 수 있는 권한이 없어요.</p>
      <Button className="mt-5" variant="outline" onClick={() => navigate(homePath)}>
        홈으로
      </Button>
    </div>
  )
}
