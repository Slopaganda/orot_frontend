import { Clock, Target } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { CRITERIA_TYPE_LABEL, DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import { sumMaxScore } from '../utils/practiceFormat.js'

// 분야·난이도 같은 짧은 표시
export function MetaTag({ children }) {
  return <Badge tone="neutral">{children}</Badge>
}

// 연습 문제 본문. 제목, 분야·난이도·예상 시간·통과 점수, 문제 상황, 요구사항, 평가 기준을 보여 준다
// 문제 상황·요구사항은 마크다운일 수 있지만, 마크다운 보기 도구가 정해지기 전이라 줄바꿈만 살려 그대로 보여 준다
// - problem: 백엔드 PracticeProblemResponse
// - headingLevel: 제목 태그 단계. 화면의 큰 제목이면 1, 결과 화면 안에 넣으면 2
export default function ProblemView({ problem, headingLevel = 1 }) {
  const Heading = `h${headingLevel}`
  const maxScore = sumMaxScore(problem.criteria)

  return (
    <article>
      <div className="flex flex-wrap items-center gap-1.5">
        <FieldChip name={problem.fieldName} />
        <MetaTag>{DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty}</MetaTag>
        {problem.estimatedMinutes != null && (
          <MetaTag>
            <Clock aria-hidden="true" size={12} />
            예상 {problem.estimatedMinutes}분
          </MetaTag>
        )}
        {problem.passScore != null && (
          <MetaTag>
            <Target aria-hidden="true" size={12} />
            {maxScore > 0 ? `${maxScore}점 중 ${problem.passScore}점 이상 통과` : `${problem.passScore}점 이상 통과`}
          </MetaTag>
        )}
      </div>

      <Heading className="mt-3 text-[28px] leading-[1.2] font-extrabold tracking-[-0.035em] text-balance">{problem.title}</Heading>

      <Section title="문제 상황">{problem.situation}</Section>
      <Section title="요구사항">{problem.requirement}</Section>

      {problem.criteria?.length > 0 && (
        <section className="mt-6">
          <h3 className="text-[15px] font-extrabold">평가 기준</h3>
          <ol className="mt-2.5 flex flex-col gap-2">
            {problem.criteria.map((criteria, index) => (
              <li
                key={criteria.practiceCriteriaId}
                className="flex items-start gap-3 rounded-2xl bg-surface px-4 py-3.5"
              >
                <span className="mt-0.5 text-[13px] font-extrabold text-muted">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] leading-6">{criteria.item}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {CRITERIA_TYPE_LABEL[criteria.itemType] ?? criteria.itemType}
                  </p>
                </div>
                <span className="flex-none text-[13px] font-bold text-label">{criteria.maxScore}점</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  )
}

// 제목 + 여러 줄 글. 글이 비어 있으면 그리지 않는다
function Section({ title, children }) {
  if (!children) return null

  return (
    <section className="mt-6">
      <h3 className="text-[15px] font-extrabold">{title}</h3>
      <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-7 text-ink/90">{children}</p>
    </section>
  )
}
