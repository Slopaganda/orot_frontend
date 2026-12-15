import { useNavigate } from 'react-router-dom'
import mascot from '../../assets/mascot.svg'
import Button from '../../components/ui/Button.jsx'
import { BACKDROP } from '../../constants/backdrop.js'

// 없는 주소로 들어왔을 때 보여 주는 화면. 구직자와 기업이 같이 쓴다
export default function NotFoundPage() {
  // 화면 이동 함수
  const navigate = useNavigate()

  return (
    <main className="flex min-h-screen break-keep flex-col items-center justify-center px-6 py-10 text-center font-sans text-ink" style={{ background: BACKDROP }}>
      <img src={mascot} alt="" className="w-28 drop-shadow-[0_14px_18px_color-mix(in_srgb,var(--color-point)_25%,transparent)] motion-safe:animate-float" />
      <h1 className="mt-6 text-3xl font-extrabold leading-snug tracking-tight">페이지를 찾을 수 없어요</h1>
      <p className="mt-3 text-[15px] leading-6 text-muted">입력한 주소에 해당하는 페이지가 없어요. 주소를 다시 확인해 주세요.</p>

      <div className="mt-8 flex gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>
          이전으로
        </Button>
        <Button onClick={() => navigate('/')}>처음으로</Button>
      </div>
    </main>
  )
}
