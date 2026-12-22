import { Link } from 'react-router-dom'
import heroImage from '../../assets/hero-train-window.jpg'
import { PATH } from '../../constants/paths.js'

// 로그인·회원가입 화면의 틀. 왼쪽에 사진과 문구, 오른쪽에 폼을 놓는다
// - title: 사진 위의 큰 문구(줄바꿈은 \n), description: 그 아래 설명
// - children: 오른쪽에 들어갈 폼
// homePath는 왼쪽 위 로고를 눌렀을 때 갈 곳. 기본은 구직자 메인이다
export default function AuthSplitLayout({ title, description, homePath = PATH.HOME, children }) {
  return (
    <div className="flex min-h-screen flex-wrap break-keep bg-surface font-sans text-ink">
      {/* 왼쪽: 사진과 문구 */}
      <section className="relative flex min-h-[280px] flex-[1_1_560px] flex-col overflow-hidden bg-ink px-12 py-10">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />

        <Link to={homePath} className="relative flex items-center gap-2 text-lg font-extrabold text-surface">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface text-xs text-ink">O</span>
          Orot
        </Link>

        <div className="relative my-auto pb-10 text-center">
          <p className="whitespace-pre-line text-[52px] font-extrabold leading-[1.12] tracking-[-0.045em]">{title}</p>
          <p className="mt-4 font-medium">{description}</p>
        </div>
      </section>

      {/* 오른쪽: 폼 */}
      <main className="flex flex-[1_1_480px] items-center justify-center px-8 py-12">{children}</main>
    </div>
  )
}
