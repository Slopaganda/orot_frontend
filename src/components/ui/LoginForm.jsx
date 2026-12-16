import { useState } from 'react'
import { Link, Navigate, NavLink } from 'react-router-dom'
import { PATH } from '../../constants/paths.js'
import { HOME_PATH } from '../../constants/role.js'
import { useLogin } from '../../hooks/useAuth.js'
import useAuthStore from '../../stores/authStore.js'

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'INVALID_CREDENTIALS') return '이메일 또는 비밀번호를 확인해 주세요.'
  if (data?.code === 'INACTIVE_MEMBER') return '탈퇴했거나 비활성화된 계정은 로그인 할 수 없어요.'
  if (data?.code === 'INVALID_INPUT') return data.message
  if (data?.code === 'LOGIN_ROLE_MISMATCH') return data.message
  return '잠시 후 다시 시도해주세요.'
}

const INPUT_STYLE =
  'min-h-[46px] w-full rounded-[10px] border border-field bg-surface px-3.5 text-[14.5px] outline-none focus:border-ink focus:ring-3 focus:ring-ink/8'

// 회원 유형 토글, 누르면 해당 로그인 화면으로 이동
const MEMBER_TABS = [
  { to: PATH.LOGIN, label: '개인 회원' },
  { to: PATH.CORP_LOGIN, label: '기업 회원' },
]

// 회원 유형별 회원가입 링크
const SIGNUP_LINKS = {
  USER: { to: PATH.SIGNUP, label: '일반 회원가입' },
  COMPANY: { to: PATH.CORP_SIGNUP, label: '기업 회원가입' },
}

// 구직자, 기업 로그인 폼
// - descripton: 제목 아래 설명, emailLabel: 이메일 입력 칸 이름
export default function LoginForm({ description, emailLabel, memberRole }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const role = useAuthStore((state) => state.role)
  const login = useLogin()
  const signupLink = SIGNUP_LINKS[memberRole]

  const handleSubmit = (e) => {
    e.preventDefault()
    login.mutate({ email, password, role: memberRole })
  }

  // 로그인에 성공했거나 이미 로그인한 사람은 역할에 맞는 화면으로 보냄
  if (role) return <Navigate to={HOME_PATH[role] ?? PATH.HOME} replace />

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-[400px]">
      <h1 className="text-2xl font-extrabold tracking-tight">로그인</h1>
      <p className="mb-6 mt-1.5 text-[13.5px] text-muted">{description}</p>

      <nav aria-label="회원 유형" className="mb-6 flex rounded-[10px] bg-line/60 p-1">
        {MEMBER_TABS.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            replace
            className={({ isActive }) =>
              `flex-1 rounded-lg py-2 text-center text-[13px] font-bold ${isActive ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <label htmlFor="email" className="mb-2 block text-[13px] font-bold text-label">
        {emailLabel}
      </label>

      <input
        id="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={INPUT_STYLE}
      />

      <label htmlFor="password" className="mb-2 mt-3.5 block text-[13px] font-bold text-label">
        비밀번호
      </label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={INPUT_STYLE}
      />

      {/* 로그인에 실패했을 때만 보인다 */}
      {login.isError && (
        <p role="alert" className="mt-2.5 text-[13px] text-error">
          {getErrorMessage(login.error)}
        </p>
      )}

      {/* 요청하는 동안에는 두 번 누르지 못하게 막는다 */}
      <button
        type="submit"
        disabled={login.isPending}
        className="mt-5 min-h-[50px] w-full cursor-pointer rounded-[10px] bg-ink text-[14.5px] font-bold text-surface hover:bg-ink/90 disabled:cursor-default disabled:opacity-40"
      >
        {login.isPending ? '로그인 중...' : '로그인'}
      </button>

      {signupLink && (
        <p className="mt-3.5 text-right text-[13px]">
          <Link to={signupLink.to} className="font-extrabold">
            {signupLink.label}
          </Link>
        </p>
      )}
    </form>
  )
}
