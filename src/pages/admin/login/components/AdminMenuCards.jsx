import { Building2, ClipboardCheck, Sparkles, Users } from 'lucide-react'

// 지금 쓸 수 있는 관리자 메뉴만 소개한다
const CARDS = [
  { icon: Building2, title: '기업 승인', text: '가입한 기업을 확인하고 승인하거나 반려해요.' },
  { icon: Sparkles, title: 'AI 평가', text: '처리에 실패한 AI 평가를 확인하고 다시 시도해요.' },
  { icon: ClipboardCheck, title: '연습 문제', text: 'AI가 만든 연습 문제를 검토하고 공개해요.' },
  { icon: Users, title: '회원·문제관리', text: '회원 계정과 문제 공개 상태를 관리해요.' },
]

// 관리자 로그인 왼쪽에서 메뉴 카드가 오른쪽에서 왼쪽으로 흐른다
// 끊김 없이 반복되도록 같은 목록을 네 번 이어 붙이고 절반만큼 민다. 두 번만 붙이면 넓은 화면에서 빈 곳이 생긴다
export default function AdminMenuCards() {
  return (
    <div className="relative -mx-12 mt-8 flex flex-1 items-center overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-cards-left motion-reduce:animate-none">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0} className="flex">
            {CARDS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex w-60 shrink-0 pr-4">
                <div className="w-full rounded-2xl bg-surface/80 p-6 text-left shadow-sm ring-1 ring-ink/5">
                  <span className="inline-block rounded-xl bg-ink p-3.5 text-surface">
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <p className="mt-5 text-[19px] font-extrabold text-ink">{title}</p>
                  <p className="mt-2 break-keep text-[14px] text-label">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
