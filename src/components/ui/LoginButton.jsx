import { Link } from 'react-router-dom'
import Button from './Button.jsx'
import useAuthStore from '../../stores/authStore.js'

// 로그인하지 않았을 때만 보이는 로그인 버튼. loginPath는 이동할 로그인 화면 주소
export default function LoginButton({ loginPath }) {
  // 로그인한 사람의 역할. 로그인하지 않았으면 비어 있다
  const role = useAuthStore((state) => state.role)

  if (role) return null

  return (
    <Button as={Link} to={loginPath} variant="outline">
      로그인
    </Button>
  )
}
