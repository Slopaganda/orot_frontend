import { Lightbulb } from 'lucide-react'

// 단계 번호 동그라미. active면 진하게
function Dot({ number, active }) {
  return (
    <span
      className={`relative z-10 flex h-[26px] w-[26px] items-center justify-center rounded-full border-[1.5px] text-xs font-extrabold ${
        active ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-muted'
      }`}
    >
      {number}
    </span>
  )
}

// 단계 한 줄: 동그라미 + 제목 + 설명. connector가 true면 아래로 이어지는 선을 그린다
function Step({ number, title, lines, connector = true }) {
  return (
    <li className={`relative grid grid-cols-[26px_minmax(0,1fr)] gap-3 ${connector ? 'pb-[18px]' : ''}`}>
      {connector && <i aria-hidden="true" className="absolute bottom-[-4px] left-3 top-[26px] w-0.5 bg-line" />}
      <Dot number={number} />
      <div className="pt-[3px]">
        <b className="text-[14.5px]">{title}</b>
        <p className="mt-[3px] text-[13px] leading-[1.6] text-muted">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
      </div>
    </li>
  )
}

// 결과 카드. passed면 초록, 아니면 회색. 왼쪽에 4번 동그라미에서 갈라지는 선을 그린다(first는 첫 카드)
function ResultCard({ title, lines, passed, first = false }) {
  return (
    <div className="relative">
      {/* 세로선: 첫 카드에서 다음 카드까지 */}
      {first && <i aria-hidden="true" className="absolute -bottom-2.5 -left-[26px] top-0 w-0.5 bg-line" />}
      {/* 꺾이는 선: 세로선에서 카드로 */}
      <i
        aria-hidden="true"
        className="absolute -left-[26px] top-0 h-1/2 w-6 rounded-bl-xl border-b-2 border-l-2 border-line"
      />
      <div
        className={`rounded-xl border bg-surface px-[13px] py-[11px] ${passed ? 'border-success/30' : 'border-line'}`}
      >
        <b className={`block text-[13.5px] ${passed ? 'text-success' : 'text-muted'}`}>{title}</b>
        <p className="mt-0.5 text-[12.5px] leading-normal text-ink">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}

export default function CriteriaFlow() {
  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-[20px] border border-line bg-surface p-5">
      <b className="text-base">이 기준은 이렇게 쓰여요</b>
      <p className="mt-1.5 text-[13px] leading-[1.6] text-muted">
        AI가 마감이 끝난 뒤 이 기준으로 제출된 모든 풀이를 먼저 살펴봐요.
        <br />
        기준을 충족한 풀이만 골라서 기업에 그대로 전달해요.
      </p>

      <ol className="mt-[18px] list-none p-0">
        <Step number={1} title="마감" lines={['참여자들의 풀이 제출이 끝나요.']} />
        <Step
          number={2}
          title="자동 필터링"
          lines={['내용이 없거나 문제와 상관없는 풀이를 제외해요.', '부적절한 표현이 담긴 풀이도 제외해요.']}
        />

        {/* 3단계: 지금 쓰는 기준이 쓰이는 곳이라 파란 점선 상자가 깜빡이며 강조 */}
        <li className="relative grid grid-cols-[26px_minmax(0,1fr)] gap-3 pb-[18px]">
          <i aria-hidden="true" className="absolute bottom-[-4px] left-3 top-[26px] w-0.5 bg-line" />
          <Dot number={3} active />
          <div className="animate-point-pulse rounded-[14px] border-[1.5px] border-dashed border-point-line bg-point-light px-[13px] pb-3 pt-[11px]">
            <div className="flex items-center gap-1.5">
              <b className="text-[14.5px]">AI 1차 평가</b>
              <span className="ml-auto rounded-full bg-surface px-2 py-[3px] text-[11px] font-extrabold text-point">
                이 기준이 쓰여요
              </span>
            </div>
            <p className="mt-1 text-[13px] leading-[1.6] text-muted">
              남은 풀이를 지금 작성하는 기준으로 살펴봐요.
              <br />
              기준을 충족한 풀이만 기업에 전달돼요.
            </p>
          </div>
        </li>

        {/* 4단계: 결과가 충족 / 미충족 두 갈래 */}
        <li className="relative grid grid-cols-[26px_minmax(0,1fr)] gap-3">
          <i aria-hidden="true" className="absolute left-3 top-[26px] h-3 w-0.5 bg-line" />
          <Dot number={4} />
          <div>
            <b className="block text-[14.5px] leading-[26px]">결과</b>
            <div className="mt-2.5 flex flex-col gap-2.5">
              <ResultCard
                first
                passed
                title="기준 충족"
                lines={['풀이가 기업에 전달돼요.', '직접 읽어 보고 면접을 제안할 수 있어요.']}
              />
              <ResultCard
                title="기준 미충족"
                lines={['기업에는 전달되지 않아요.', '참여자에게는 AI 피드백이 전해져요.']}
              />
            </div>
          </div>
        </li>
      </ol>

      {/* 안내 상자 */}
      <p className="mt-5 flex items-center gap-2.5 rounded-xl border border-notice-line bg-notice px-[13px] py-[11px] text-[12.5px] font-semibold leading-[1.6] text-notice-ink">
        <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-surface">
          <Lightbulb aria-hidden="true" size={17} />
        </span>
        <span className="whitespace-nowrap tracking-[-0.01em]">기준이 구체적일수록 적합한 풀이만 전달받아요.</span>
      </p>
    </div>
  )
}
