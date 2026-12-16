import { Link } from 'react-router-dom'
import useAuthStore from '../../stores/authStore.js'

// 로그인하지 않았을 때만 보이는 로그인 버튼. loginPath는 이동할 로그인 화면 주소
export default function LoginButton({ loginPath }) {
  // 로그인한 사람의 역할. 로그인하지 않았으면 비어 있다
  const role = useAuthStore((state) => state.role)

  if (role) return null

  return (
    <Link
      to={loginPath}
      className="inline-flex min-h-11 items-center rounded-[10px] border border-line bg-surface px-4 text-[14.5px] font-bold"
    >
      로그인
    </Link>
  )
}
