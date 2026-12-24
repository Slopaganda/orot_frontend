import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../Button.jsx'
import Input from '../Input.jsx'
import { LOGIN_PATH } from '../../../constants/role.js'
import { useRequestPasswordReset } from '../../../hooks/useAuth.js'

// 서버가 보낸 오류 코드에 맞는 안내 문구를 고른다
function getErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'EMAIL_SEND_LIMITED') return '너무 자주 요청했어요. 잠시 후 다시 시도해 주세요.'
  if (data?.code === 'INVALID_INPUT') return data.message
  return '잠시 후 다시 시도해 주세요.'
}

// 개인·기업 공통 메일 요청 폼. 돌아갈 로그인 주소는 회원 유형에 맞춘다.
export default function ForgotPasswordForm({ memberRole = 'USER' }) {
  const [email, setEmail] = useState('')
  const request = useRequestPasswordReset()

  const handleSubmit = (e) => {
    e.preventDefault()
    request.mutate({ email })
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-[400px]">
      <h1 className="text-2xl font-extrabold tracking-tight">비밀번호 재설정</h1>
      <p className="mb-6 mt-1.5 text-[13.5px] text-muted">링크는 15분 동안만 쓸 수 있어요.</p>

      <label htmlFor="email" className="mb-2 block text-[13px] font-bold text-label">
        {memberRole === 'COMPANY' ? '회사 이메일' : '이메일'}
      </label>
      <Input
        id="email"
        type="email"
        autoComplete="email"
        required
        disabled={request.isPending}
        value={email}
        onChange={(e) => {
          // 요청이 끝난 뒤 이메일을 고치면 이전 결과(성공, 오류)를 지운다. 보내는 중에는 입력을 막는다
          if (request.isError || request.isSuccess) request.reset()
          setEmail(e.target.value)
        }}
      />

      {request.isError && (
        <p role="alert" className="mt-2.5 text-[13px] text-error-ink">
          {getErrorMessage(request.error)}
        </p>
      )}

      {/* 가입 여부와 상관없이 같은 안내를 보여 준다 (서버도 같은 응답을 준다) */}
      {request.isSuccess && (
        <p role="status" className="mt-2.5 text-[13px] font-bold text-success-ink">
          가입된 이메일이라면 재설정 링크를 보냈어요. 메일함을 확인해 주세요.
        </p>
      )}

      <Button type="submit" disabled={request.isPending} className="mt-5 w-full">
        {request.isPending ? '보내는 중...' : request.isSuccess ? '다시 보내기' : '재설정 메일 보내기'}
      </Button>

      <p className="mt-3.5 text-right text-[13px]">
        <Link to={LOGIN_PATH[memberRole]} className="font-extrabold">
          로그인으로 돌아가기
        </Link>
      </p>
    </form>
  )
}
