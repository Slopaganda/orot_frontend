import { Clock, Scale, Search, Target } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { CRITERIA_TYPE_LABEL, DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import { sumMaxScore } from '../utils/practiceFormat.js'

// 평가 기준 종류별 알약 색과 아이콘
const CRITERIA_TYPE = {
  FIND: { tone: 'blue', icon: Search },
  JUDGE: { tone: 'violet', icon: Scale },
}

// 난이도별 알약 색. 상태 색을 빌려 쓴다
const DIFFICULTY_TONE = {
  BEGINNER: 'success',
  INTERMEDIATE: 'notice',
  ADVANCED: 'error',
}

// 예상 시간 같은 짧은 표시
function MetaTag({ children, tone = 'neutral' }) {
  return <Badge tone={tone}>{children}</Badge>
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
        <MetaTag tone={DIFFICULTY_TONE[problem.difficulty]}>
          {DIFFICULTY_LABEL[problem.difficulty] ?? problem.difficulty}
        </MetaTag>
        {problem.estimatedMinutes != null && (
          <MetaTag>
            <Clock aria-hidden="true" size={12} />
            예상 {problem.estimatedMinutes}분
          </MetaTag>
        )}
        {problem.passScore != null && (
          <MetaTag tone="point">
            <Target aria-hidden="true" size={12} />
            {maxScore > 0 ? `${maxScore}점 중 ${problem.passScore}점 이상 통과` : `${problem.passScore}점 이상 통과`}
          </MetaTag>
        )}
      </div>

      <Heading className="mt-3 text-[28px] leading-[1.2] font-extrabold tracking-[-0.035em] text-balance">
        {problem.title}
      </Heading>

      <Section title="문제 상황">{problem.situation}</Section>
      <Section title="요구사항">{problem.requirement}</Section>

      {problem.criteria?.length > 0 && (
        <section className="mt-6">
          <h3 className="text-base font-extrabold tracking-[-0.02em]">평가 기준</h3>
          <ol className="mt-2.5 flex flex-col gap-2">
            {problem.criteria.map((criteria, index) => {
              const type = CRITERIA_TYPE[criteria.itemType]
              const TypeIcon = type?.icon
              // 이 항목까지 더한 점수가 전체 배점에서 차지하는 비율(누적)
              const upTo = problem.criteria.slice(0, index + 1).reduce((sum, item) => sum + item.maxScore, 0)
              const total = maxScore > 0 ? Math.round((upTo / maxScore) * 100) : 0

              return (
                <li
                  key={criteria.practiceCriteriaId}
                  className="flex items-start gap-3 rounded-2xl bg-surface px-4 py-3.5"
                >
                  <span className="w-4 flex-none text-[15.5px] leading-6 font-extrabold text-muted">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-3">
                      <p className="min-w-0 flex-1 text-[15.5px] leading-6 font-bold wrap-anywhere">{criteria.item}</p>
                      <span className="flex-none text-[16px] leading-6 font-extrabold">{criteria.maxScore}점</span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <Badge tone={type?.tone ?? 'neutral'}>
                        {TypeIcon && <TypeIcon aria-hidden="true" size={12} />}
                        {CRITERIA_TYPE_LABEL[criteria.itemType] ?? criteria.itemType}
                      </Badge>
                      {/* 이 항목까지 쌓인 점수만큼 채운다 */}
                      <div
                        role="img"
                        aria-label={`이 항목까지 전체 배점의 ${total}%`}
                        className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas"
                      >
                        <div className="h-full rounded-full bg-muted/45" style={{ width: `${total}%` }} />
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}
    </article>
  )
}

// 제목 + 여러 줄 글. 글이 비어 있으면 그리지 않는다
// 글은 마크다운이 아니라 서버가 만든 일반 글이다. 줄바꿈을 살려 그리고, 서버가 붙인 '■' 머리글 줄만 굵게 한다
function Section({ title, children }) {
  if (!children) return null

  return (
    <section className="mt-6 rounded-2xl bg-surface px-5 py-4.5">
      <h3 className="text-base font-extrabold tracking-[-0.02em]">{title}</h3>
      <div className="mt-2.5 text-[15px] leading-[1.78] wrap-anywhere text-label">
        {children.split('\n').map((line, index) =>
          line.startsWith('■') ? (
            <p key={index} className="mt-1 font-extrabold text-ink first:mt-0">
              {line}
            </p>
          ) : (
            <p key={index} className="min-h-[1.78em]">
              {line}
            </p>
          ),
        )}
      </div>
    </section>
  )
}
