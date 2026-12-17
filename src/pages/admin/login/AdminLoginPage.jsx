import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Input from '../../../components/ui/Input.jsx'
import NoticeBox from '../../../components/ui/NoticeBox.jsx'
import { BACKDROP } from '../../../constants/backdrop.js'
import { PATH } from '../../../constants/paths.js'
import { HOME_PATH } from '../../../constants/role.js'
import { useLogin } from '../../../hooks/useAuth.js'
import useAuthStore from '../../../stores/authStore.js'

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'INVALID_CREDENTIALS') return '이메일 또는 비밀번호를 확인해 주세요.'
  if (data?.code === 'INACTIVE_MEMBER') return '탈퇴했거나 비활성화된 계정은 로그인할 수 없어요.'
  if (data?.code === 'LOGIN_ROLE_MISMATCH') return '관리자 계정이 아니에요.'
  if (data?.code === 'INVALID_INPUT') return data.message
  return '잠시 후 다시 시도해 주세요.'
}

// 관리자 로그인
export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const role = useAuthStore((state) => state.role)
  const login = useLogin()

  const handleSubmit = (e) => {
    e.preventDefault()
    login.mutate({ email, password, role: 'ADMIN' })
  }

  // 로그인에 성공했거나 이미 로그인한 사람은 역할에 맞는 화면으로 보냄
  if (role) return <Navigate to={HOME_PATH[role] ?? PATH.HOME} replace />

  return (
    <main
      className="flex min-h-screen items-center justify-center break-keep px-4 py-12 font-sans text-ink"
      style={{ background: BACKDROP }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[420px] rounded-[22px] bg-surface p-9 shadow-sm ring-1 ring-ink/5"
      >
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-black text-surface">
            O
          </span>
          Orot
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] text-surface">관리자</span>
        </div>

        <h1 className="mt-6 text-[28px] font-extrabold tracking-tight">관리자 로그인</h1>
        <p className="mb-5 mt-1.5 text-sm text-muted">관리자 계정만 접속할 수 있어요.</p>

        <label htmlFor="email" className="mb-2 block text-[13px] font-bold text-label">
          이메일
        </label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password" className="mb-2 mt-3.5 block text-[13px] font-bold text-label">
          비밀번호
        </label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* 로그인에 실패했을 때만 보인다 */}
        {login.isError && (
          <p role="alert" className="mt-2.5 text-[13px] text-error">
            {getErrorMessage(login.error)}
          </p>
        )}

        {/* 요청하는 동안에는 두 번 누르지 못하게 막는다 */}
        <Button type="submit" disabled={login.isPending} className="mt-5 w-full">
          {login.isPending ? '로그인 중...' : '로그인'}
        </Button>

        <NoticeBox className="mt-4">회원가입은 없어요. 관리자 계정은 따로 발급해요.</NoticeBox>
      </form>
    </main>
  )
}
