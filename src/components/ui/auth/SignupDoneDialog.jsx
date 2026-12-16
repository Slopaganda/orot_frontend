import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../../stores/authStore.js'
import Button from '../Button.jsx'
import ConfirmDialog from '../ConfirmDialog.jsx'

// 가입 완료 알림창. auth가 없으면(자동 로그인 실패) 로그인 화면으로 보낸다
export default function SignupDoneDialog({ auth, loginPath }) {
  const setAuth = useAuthStore((state) => state.setAuth)
  const navigate = useNavigate()

  // 로그인 정보를 저장하면 가입 화면이 역할에 맞는 화면으로 보낸다
  const handleClose = () => (auth ? setAuth(auth) : navigate(loginPath, { replace: true }))

  return (
    <ConfirmDialog
      id="signup-done"
      title="가입이 완료됐어요"
      description={auth ? '바로 시작할 수 있어요.' : '로그인해 주세요.'}
      onCancel={handleClose}
    >
      <Button onClick={handleClose}>{auth ? '시작하기' : '로그인하러 가기'}</Button>
    </ConfirmDialog>
  )
}
