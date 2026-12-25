import { Check, X } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import { CRITERIA_TYPE_LABEL, VERDICT_LABEL } from '../../../../constants/practice.js'
import { formatDateTime, sumMaxScore } from '../utils/practiceFormat.js'
import ModelAnswer from './ModelAnswer.jsx'
import StatusPill from './StatusPill.jsx'

// 판정 알약 색
const VERDICT_TONES = {
  MET: 'success',
  PARTIAL: 'notice',
  NONE: 'neutral',
}

// 채점이 끝난(DONE) 평가 결과. 총점과 통과 여부, 한 줄 평, 항목별 점수와 이유를 보여 준다
// - evaluation: 백엔드 PracticeEvaluationResponse
// - children: 점수 옆에 둘 내용. 예) 받은 포인트 안내
export default function EvaluationView({ evaluation, children }) {
  const items = evaluation.items ?? []
  const maxScore = sumMaxScore(items)

  return (
    <section aria-labelledby="evaluation-title">
      <div className="rounded-[18px] border border-line bg-surface px-4 py-5 sm:px-5.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="evaluation-title" className="text-lg font-extrabold tracking-tight">
            채점 결과
          </h2>
          <StatusPill status={evaluation.status} passed={evaluation.passed} />
          {evaluation.evaluatedAt && (
            <span className="ml-auto text-[12.5px] text-muted">{formatDateTime(evaluation.evaluatedAt)} 채점</span>
          )}
        </div>

        {/* 점수와 포인트 안내. 넓은 화면에서는 나란히 두어, 화면이 낮아도 스크롤하지 않고 함께 보이게 한다 */}
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-none">
            <p className="flex items-baseline gap-1.5">
              <span className="text-[72px] leading-none font-extrabold tracking-[-0.04em]">
                {evaluation.totalScore ?? 0}
              </span>
              <span className="text-[18px] font-bold text-muted">/ {maxScore}점</span>
            </p>
            <p className="mt-2 text-[13.5px] text-muted">
              {evaluation.passed
                ? `통과 점수 ${evaluation.passScore}점을 넘었어요.`
                : `통과 점수 ${evaluation.passScore}점에 ${Math.max(0, (evaluation.passScore ?? 0) - (evaluation.totalScore ?? 0))}점 모자라요.`}
            </p>
          </div>
          {children}
        </div>

        {evaluation.summary && (
          <p className="mt-4 whitespace-pre-wrap rounded-xl bg-canvas px-4 py-3 text-[14px] leading-7">{evaluation.summary}</p>
        )}
      </div>

      {items.length > 0 && (
        <ol className="mt-4 flex flex-col gap-3">
          {items.map((item, index) => (
            <ScoreItem key={item.practiceCriteriaId} item={item} index={index} />
          ))}
        </ol>
      )}

      <ModelAnswer modelAnswer={evaluation.modelAnswer} />
    </section>
  )
}

// 평가 기준 항목 하나의 결과
function ScoreItem({ item, index }) {
  return (
    <li className="rounded-[18px] border border-line bg-surface px-4 py-4 sm:px-5.5">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 text-[13px] font-extrabold text-muted">{index + 1}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-bold leading-6">{item.item}</p>
          <p className="mt-0.5 text-xs text-muted">{CRITERIA_TYPE_LABEL[item.itemType] ?? item.itemType}</p>
        </div>
        <div className="flex flex-none items-center gap-2">
          {item.verdict && (
            <Badge tone={VERDICT_TONES[item.verdict] ?? VERDICT_TONES.NONE}>
              {VERDICT_LABEL[item.verdict] ?? item.verdict}
            </Badge>
          )}
          <span className="text-[14px] font-extrabold">
            {item.score ?? 0}
            <span className="font-bold text-muted"> / {item.maxScore}점</span>
          </span>
        </div>
      </div>

      {item.reason && (
        <p className="mt-3 text-[13.5px] leading-6 whitespace-pre-wrap text-label sm:pl-6">{item.reason}</p>
      )}

      {/* 조건 판단(JUDGE) 항목만 조건별 결과가 있다 */}
      {item.checks?.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2 sm:pl-6">
          {item.checks.map((check) => (
            <ConditionCheck key={check.no} check={check} />
          ))}
        </ul>
      )}
    </li>
  )
}

// 조건 하나의 충족 여부와 확인하는 이유, 답안에서 근거로 옮긴 문장
function ConditionCheck({ check }) {
  const Icon = check.met ? Check : X

  return (
    <li className="rounded-xl bg-canvas px-3.5 py-2.5">
      <p className="flex items-start gap-2 text-[13.5px] leading-6">
        <Icon
          aria-label={check.met ? '충족' : '미충족'}
          size={16}
          strokeWidth={2.5}
          className={`mt-1 flex-none ${check.met ? 'text-success' : 'text-muted'}`}
        />
        <span>{check.condition}</span>
      </p>
      {/* 채우지 못한 조건에는 이 조건을 왜 확인하는지 알려 준다 */}
      {!check.met && check.conditionReason && (
        <p className="mt-1 pl-6 text-[12.5px] leading-5 break-keep text-label">
          <span className="mr-1.5 font-bold">왜 필요한가요?</span>
          {check.conditionReason}
        </p>
      )}
      {check.evidence?.length > 0 && (
        <div className="mt-1.5 flex flex-col gap-1 pl-6">
          {check.evidence.map((quote, i) => (
            <blockquote key={i} className="border-l-2 border-line pl-2.5 text-[12.5px] leading-5 text-muted">
              {quote}
            </blockquote>
          ))}
        </div>
      )}
    </li>
  )
}
