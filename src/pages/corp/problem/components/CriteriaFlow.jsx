import { CircleCheckBig, CircleMinus } from 'lucide-react'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'

// 문장을 한 줄씩 보여 준다
function Lines({ lines }) {
  return lines.map((line) => (
    <span key={line} className="block">
      {line}
    </span>
  ))
}

// 단계 번호 동그라미. active면 진하게
function Dot({ number, active }) {
  return (
    <span
      className={`relative z-10 flex h-6.5 w-6.5 items-center justify-center rounded-full border-[1.5px] text-xs font-extrabold ${
        active ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-muted'
      }`}
    >
      {number}
    </span>
  )
}

// 단계 한 줄: 동그라미 + 내용. last면 아래로 이어지는 선을 짧게만 그린다(결과 카드의 선과 이어진다)
function Step({ number, active, last = false, children }) {
  return (
    <li className={`relative grid grid-cols-[--spacing(6.5)_minmax(0,1fr)] gap-3 ${last ? '' : 'pb-4.5'}`}>
      <i aria-hidden="true" className={`absolute left-3 top-6.5 w-0.5 bg-line ${last ? 'h-3' : '-bottom-1'}`} />
      <Dot number={number} active={active} />
      {children}
    </li>
  )
}

// 제목과 설명만 있는 단계 내용
function StepText({ title, lines }) {
  return (
    <div className="pt-[3px]">
      <b className="text-[14.5px]">{title}</b>
      <p className="mt-[3px] text-[13px] leading-[1.6] text-muted">
        <Lines lines={lines} />
      </p>
    </div>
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
        className={`flex items-center gap-2.5 rounded-xl border bg-surface px-[13px] py-[11px] ${passed ? 'border-green-line' : 'border-line'}`}
      >
        {/* 충족은 체크, 미충족은 빼기 표시 */}
        {passed ? (
          <CircleCheckBig aria-hidden="true" size={20} className="flex-none text-green-ink" />
        ) : (
          <CircleMinus aria-hidden="true" size={20} className="flex-none text-muted/60" />
        )}
        <div className="min-w-0">
          <b className={`block text-[13.5px] ${passed ? 'text-green-ink' : 'text-muted'}`}>{title}</b>
          <p className="mt-0.5 text-[12.5px] leading-normal text-ink">
            <Lines lines={lines} />
          </p>
        </div>
      </div>
    </div>
  )
}

// 오른쪽 안내 패널: 평가 기준이 어디에 쓰이는지 4단계 흐름으로 보여 준다
export default function CriteriaFlow() {
  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-[20px] border border-line bg-surface p-5">
      <b className="text-base">이 기준은 이렇게 쓰여요</b>
      <p className="mt-1.5 text-[13px] leading-[1.6] text-muted">
        <Lines lines={['AI가 마감이 끝난 뒤 이 기준으로 제출된 모든 풀이를 먼저 살펴봐요.', '기준을 충족한 풀이만 골라서 기업에 그대로 전달해요.']} />
      </p>

      <ol className="mt-4.5 list-none p-0">
        <Step number={1}>
          <StepText title="마감" lines={['참여자들의 풀이 제출이 끝나요.']} />
        </Step>
        <Step number={2}>
          <StepText
            title="자동 필터링"
            lines={['내용이 없거나 문제와 상관없는 풀이를 제외해요.', '부적절한 표현이 담긴 풀이도 제외해요.']}
          />
        </Step>

        {/* 3단계: 지금 쓰는 기준이 쓰이는 곳이라 파란 점선 상자가 깜빡이며 강조 */}
        <Step number={3} active>
          <div className="animate-blue-pulse rounded-[14px] border-[1.5px] border-dashed border-blue-line bg-blue-bg px-[13px] pb-3 pt-[11px]">
            <div className="flex items-center gap-1.5">
              <b className="text-[14.5px]">AI 1차 평가</b>
              <span className="ml-auto rounded-lg border border-blue-line bg-surface px-2 py-[3px] text-[11px] font-extrabold text-blue-ink">
                이 기준이 쓰여요
              </span>
            </div>
            <p className="mt-1 text-[13px] leading-[1.6] text-muted">
              <Lines lines={['남은 풀이를 지금 작성하는 기준으로 살펴봐요.', '기준을 충족한 풀이만 기업에 전달돼요.']} />
            </p>
          </div>
        </Step>

        {/* 4단계: 결과가 충족 / 미충족 두 갈래 */}
        <Step number={4} last>
          <div>
            <b className="block text-[14.5px] leading-6.5">결과</b>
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
        </Step>
      </ol>

      {/* 안내 상자 */}
      <NoticeBox className="mt-5">기준이 구체적일수록 적합한 풀이만 전달받아요.</NoticeBox>
    </div>
  )
}
