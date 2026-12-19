import { ChevronRight, PenLine } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import { FIELDS } from '../../../constants/fields.js'
import { PATH } from '../../../constants/paths.js'

// 출제 순서 안내
const STEPS = [
  { title: '문제 작성', desc: '상황 · 요구사항' },
  { title: '평가 기준', desc: '통과 기준 정하기' },
  { title: '분야 · 태그 · 게시', desc: 'AI 추천 확인' },
]

// 오른쪽에 겹쳐 보여 주는 예시 카드. 실제 문제가 가짜이다
const SAMPLE_CARDS = [
  {
    badge: '임시 저장',
    field: '백엔드',
    title: '정산 배치 이중 실행 방지와 원장 보정 설계',
    meta: '작성 중 · 평가 기준 2/3',
    tags: ['Spring Batch', 'MySQL'],
    position: 'top-10 left-2.5 -rotate-7 opacity-90',
  },
  {
    badge: '모집 중',
    field: 'DevOps',
    title: 'CI/CD 배포 지연 병목 진단',
    meta: 'D-2 · 비공개 60분 · 참여 34명',
    tags: ['Docker', 'BuildKit'],
    position: 'top-37.5 left-22 z-10 -rotate-1 shadow-[0_40px_80px] shadow-blue-ink/30',
  },
  {
    badge: '마감',
    field: '데이터',
    title: '실시간 이벤트 파이프라인 백프레셔 설계',
    meta: '마감 · 통과 답안 16명',
    tags: ['Kafka', 'Flink'],
    position: 'top-62.5 -right-2.5 rotate-6 opacity-95',
  },
]

// 분야 이름으로 알약 색을 찾는다
const fieldColor = (name) => FIELDS.find((field) => field.name === name)?.color

function SampleCard({ badge, field, title, meta, tags, position }) {
  return (
    <div className={`absolute w-95 rounded-[26px] bg-surface p-6 shadow-[0_30px_60px] shadow-blue-ink/20 ring-1 ring-surface ${position}`}>
      <div className="flex gap-1.5">
        <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-bold text-label">{badge}</span>
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${fieldColor(field)}`}>{field}</span>
      </div>
      <b className="mt-3.5 block text-[19px] leading-[1.4] font-extrabold tracking-[-0.02em]">{title}</b>
      <p className="mt-2 text-[13.5px] font-semibold text-muted">{meta}</p>
      <div className="mt-4 flex gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="rounded-lg bg-canvas px-2.5 py-1 text-xs font-bold text-muted">
            #{tag}
          </span>
        ))}
      </div>
    </div>
  )
}

// 문제 출제 소개. 출제를 시작하기 전에 순서를 알려 주고, 새 문제 작성으로 보낸다
export default function ProblemListPage() {
  const navigate = useNavigate()

  return (
    <section className="grid items-center gap-10 py-6 lg:min-h-[calc(100vh-10rem)] lg:grid-cols-[1.05fr_1fr] lg:py-0">
      <div>
        <p className="text-lg font-bold tracking-[-0.01em] text-label sm:text-xl">
          실무 문제 출제, <b className="font-extrabold text-ink">Orot</b>에서
        </p>
        <h1 className="mt-4.5 text-4xl leading-[1.28] font-extrabold tracking-[-0.04em] sm:text-5xl">
          우리 팀이 겪은 문제로
          <br />
          함께할 개발자를 찾아보세요
        </h1>
        <p className="mt-5 text-[17px] leading-[1.65] text-muted">
          이력서 대신 실제 업무 상황을 문제로 내면,
          <br />
          마감 후 AI가 1차 평가한 답안을 받아볼 수 있어요.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={() => navigate(PATH.CORP_PROBLEM_NEW)} className="inline-flex min-h-15 items-center justify-center gap-2 rounded-full px-7.5 text-[17px] font-extrabold whitespace-nowrap">
            새 문제 작성하기
            <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </Button>
          {/* 지금은 누르면 아무 일도 없다 */}
          <Button variant="outline" className="inline-flex min-h-15 items-center justify-center gap-2 rounded-full border-ink! px-7.5 text-[17px] font-extrabold whitespace-nowrap">
            임시 저장 이어 쓰기
            <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
          </Button>
        </div>

        <ol className="mt-12 flex flex-wrap gap-2.5">
          {STEPS.map(({ title, desc }, index) => (
            <li key={title} className="flex items-center gap-2.5 rounded-[18px] bg-surface/70 py-3 pr-4 pl-3 ring-1 ring-surface">
              <span className="flex size-7.5 flex-none items-center justify-center rounded-full bg-blue-bg text-[13px] font-extrabold text-blue-ink">
                {index + 1}
              </span>
              <div>
                <b className="block text-sm font-extrabold">{title}</b>
                <span className="mt-px block text-xs font-semibold text-muted">{desc}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* 꾸밈이라 PC에서만 보여 준다 */}
      <div aria-hidden="true" className="relative hidden h-130 lg:block">
        <span className="absolute top-2.5 left-10 size-4.5 rounded-full bg-blue-line" />
        <span className="absolute top-30 right-10 size-3 rounded-full bg-job-data-line" />
        <span className="absolute bottom-10 left-7.5 size-5.5 rounded-full bg-job-frontend-line" />
        {SAMPLE_CARDS.map((card) => (
          <SampleCard key={card.title} {...card} />
        ))}
        <span className="absolute top-30 left-105 z-20 flex size-18.5 rotate-10 items-center justify-center rounded-3xl bg-ink text-surface shadow-xl">
          <PenLine size={32} />
        </span>
      </div>
    </section>
  )
}
