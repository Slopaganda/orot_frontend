import { Link } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import { PATH } from '../../../../../constants/paths.js'
import MyPageCard from '../MyPageCard.jsx'

// 간편 로그인으로 가입해 비밀번호가 없는 회원에게 '비밀번호 변경' 대신 보여 주는 칸
export default function PasswordCreateCard() {
  return (
    <MyPageCard title="비밀번호" compact>
      <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between md:gap-4">
        <p className="break-keep text-[13.5px] leading-6 text-muted">
          간편 로그인으로 가입해서 비밀번호가 없어요. 메일로 비밀번호를 만들면 이메일로도 로그인할 수 있어요.
        </p>
        <Button as={Link} to={PATH.FORGOT_PASSWORD} variant="outline" className="w-full flex-none md:w-40">
          비밀번호 만들기
        </Button>
      </div>
    </MyPageCard>
  )
}
