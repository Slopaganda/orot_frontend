import { Check, Mail, X } from 'lucide-react'

// 켜면 기업에 보이는 것. 닉네임은 화면에서 채운다
const getShownItems = (nickname) => [
  { title: '닉네임', description: `기업에 보이는 이름: ${nickname}` },
  { title: '통과한 연습 풀이', description: '문제, 내 답안, 채점 결과' },
  { title: '통과한 공개 실무 풀이', description: '문제가 마감된 뒤부터 문제, 내 답안' },
  { title: '분야별 통과한 문제 수와 평균 점수', description: '기업이 인재를 찾을 때 봐요' },
]

// 켜도 기업에 보이지 않는 것
const HIDDEN_ITEMS = [
  { title: '이메일', description: '제안을 수락하면 그 기업에 이메일이 전달돼요' },
  { title: '통과하지 못한 풀이', description: '비공개 실무 풀이는 통과해도 안 보여요' },
  { title: '답안에 적은 이메일과 휴대폰 번호', description: '기업에는 가려서 보여 줘요' },
  { title: '내가 숨긴 풀이', description: '풀이마다 따로 숨길 수 있어요' },
]

// 포지션 제안 받기가 꺼져 있을 때의 안내. 켜면 무엇이 보이고 무엇이 안 보이는지 알려 준다
export default function HeadhuntGuide({ nickname }) {
  return (
    // 낮은 창에서 길면 이 안만 스크롤한다. 스크롤 막대는 카드 오른쪽 여백에 늘 보여 준다
    <div className="mt-4 min-h-0 scrollbar-card lg:-mr-4.5 lg:overflow-y-scroll lg:overscroll-contain lg:pr-1">
      <div className="grid gap-4 sm:grid-cols-2">
        <GuideCard
          title="켜면 기업에 보여요"
          items={getShownItems(nickname)}
          icon={Check}
          iconClass="text-success-ink"
        />
        <GuideCard title="켜도 안 보여요" items={HIDDEN_ITEMS} icon={X} iconClass="text-muted" />
      </div>
      <p className="mt-4 flex items-center gap-2 px-1 text-sm break-keep text-label">
        <Mail aria-hidden="true" size={16} className="flex-none text-muted" />
        계정 관리에서 이메일 제공에 동의해 두면, 내가 통과한 실무 문제를 낸 기업은 제안을 보내지 않아도 이메일을 요청해
        바로 받을 수 있어요.
      </p>
    </div>
  )
}

// 안내 카드 한 장
function GuideCard({ title, items, icon: Icon, iconClass }) {
  return (
    <div className="rounded-2xl bg-surface px-5.5 py-5">
      <h3 className="text-base font-extrabold tracking-[-0.02em]">{title}</h3>
      <ul className="mt-3.5 flex flex-col gap-3.5">
        {items.map((item) => (
          <li key={item.title} className="flex items-start gap-2.5 break-keep">
            <Icon aria-hidden="true" size={17} strokeWidth={2.4} className={`mt-0.75 flex-none ${iconClass}`} />
            <span>
              <b className="block text-[15px] leading-6 font-bold">{item.title}</b>
              <span className="block text-[13.5px] leading-5.5 text-muted">{item.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
