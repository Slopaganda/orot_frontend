import { useState } from 'react'
import { CircleCheck, Target, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../../../../components/ui/Badge.jsx'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { FIELDS } from '../../../../../constants/fields.js'
import { PATH } from '../../../../../constants/paths.js'
import { useMyStatistics } from '../../../../../hooks/useStatistics.js'
import MyPageCard from '../MyPageCard.jsx'
import CompetencyRadar from './CompetencyRadar.jsx'
import GrowthSummaryCard from './GrowthSummaryCard.jsx'
import StatisticsControls from './StatisticsControls.jsx'
import StatisticsPanel from './StatisticsPanel.jsx'

const SERIES = [
  { key: 'proficiencyScore', name: '숙련도', color: 'var(--color-point-ink)' },
  { key: 'interestScore', name: '관심도', color: 'var(--color-success-ink)', dashed: true },
]

// 요약 카드 한 칸. 왼쪽에 아이콘 제목과 설명, 오른쪽에 값을 놓는다. 값이 글자(분야 이름)면 valueSize로 작게 한다
// 레벨별 시작 숙련도. Lv.1부터 차례로이고, 백엔드 CompetencyScale의 기준과 같아야 한다
const LEVEL_FLOORS = [0, 10, 20, 30, 40, 50, 60, 75, 90, 100]

// 지금 레벨에서 다음 레벨까지 얼마나 왔는지(0~100). 최고 레벨이면 100
function getLevelProgress({ evaluated, level, nextLevel, nextLevelScore, proficiencyScore }) {
  if (!evaluated) return 0
  if (nextLevel === null) return 100
  const floor = LEVEL_FLOORS[level - 1]
  return Math.min(100, Math.max(0, ((proficiencyScore - floor) / (nextLevelScore - floor)) * 100))
}

function Metric({ label, icon: Icon, children, description, valueSize = 'text-2xl' }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-surface p-4">
      {/* 제목은 줄이지 않는다. 제목과 값이 한 줄에 안 들어가면 값이 아랫줄로 내려간다 */}
      <div className="flex-1">
        <p className="flex items-center gap-1.5 text-base font-extrabold whitespace-nowrap text-ink">
          <Icon aria-hidden="true" size={17} className="flex-none" />
          {label}
        </p>
        <p className="mt-2 text-[13px] break-keep text-muted">{description}</p>
      </div>
      <p className={`ml-auto text-right font-extrabold whitespace-nowrap tabular-nums ${valueSize}`}>{children}</p>
    </div>
  )
}

export default function HexagonTab() {
  const query = useMyStatistics()
  const [filter, setFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const data = query.data

  if (query.isPending) return <Message>내 역량을 불러오는 중이에요.</Message>
  if (query.isError)
    return (
      <Message>
        역량 정보를 불러오지 못했어요.
        {query.error.response?.status !== 404 && (
          <Button variant="outline" onClick={() => query.refetch()}>
            다시 불러오기
          </Button>
        )}
      </Message>
    )

  const primary = data.fields.find((field) => field.fieldId === data.primaryFieldId)
  const selected = data.fields.find((field) => field.fieldId === selectedId) ?? primary ?? data.fields[0]
  const series = SERIES.filter((item) => filter === 'all' || filter === item.key)
  const count = data.evaluationCounts
  const growth = Math.trunc(data.primaryFieldGrowth30Days)
  // 주력 분야 아이콘. 주력 분야가 없으면 과녁 모양
  const PrimaryIcon = FIELDS.find((field) => field.name === primary?.fieldName)?.icon ?? Target
  const remainingScore =
    selected?.nextLevelScore == null
      ? 0
      : Math.max(0, Math.trunc(selected.nextLevelScore) - Math.trunc(selected.proficiencyScore))

  return (
    <StatisticsPanel label="내 육각형">
      {/* 요약 카드는 본문과 함께 스크롤한다. 아래 카드와는 카드끼리와 같은 12px 간격이다 */}
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        <Metric
          label="평가 완료"
          icon={CircleCheck}
          description={`연습 ${count.practiceCount} · 실무 ${count.companyCount}`}
        >
          {count.evaluatedCount}
          <span className="ml-1 text-sm text-muted">건</span>
        </Metric>
        <Metric
          label="주력 분야"
          icon={PrimaryIcon}
          valueSize="text-lg"
          description={primary ? `숙련도 ${Math.trunc(primary.proficiencyScore)}점` : '첫 평가를 완료해 보세요.'}
        >
          {primary ? (
            <>
              {primary.fieldName} <span className="text-sm text-muted">Lv.{primary.level}</span>
            </>
          ) : (
            '아직 없어요'
          )}
        </Metric>
        <Metric
          label="최근 30일 성장"
          icon={TrendingUp}
          description={primary ? `${primary.fieldName} 숙련도 기준` : '평가가 반영되면 확인할 수 있어요.'}
        >
          {growth > 0 ? '+' : ''}
          {growth}
          <span className="ml-1 text-sm text-muted">점</span>
        </Metric>
      </div>
      {count.evaluatedCount === 0 && (
        <Message>
          아직 정상 평가가 완료된 풀이가 없어요. 연습 문제부터 시작해 보세요.
          <Button as={Link} to={PATH.PRACTICE} size="sm">
            연습 문제 풀기
          </Button>
        </Message>
      )}

      <MyPageCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">분야별 역량</h2>
            <p className="mt-1 text-sm text-muted">문제 풀이로 쌓아온 숙련도와 관심도를 확인해 보세요.</p>
          </div>
          <StatisticsControls
            label="육각형 표시 지표"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: '전체' },
              { value: 'proficiencyScore', label: '숙련도' },
              { value: 'interestScore', label: '관심도' },
            ]}
          />
        </div>
        <div className="mt-3 grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:items-center">
          <div className="min-w-0">
            <CompetencyRadar
              fields={data.fields}
              series={series}
              label="6개 분야의 숙련도와 관심도. 상세 점수는 분야별 목록에서 확인할 수 있어요."
            />
            <div className="flex justify-center gap-5 text-xs font-bold">
              {series.map((item) => (
                <span key={item.key} style={{ color: item.color }}>
                  {item.dashed ? '┄' : '━'} {item.name}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-xs font-bold text-muted">
              <span>분야별 점수</span>
              <span>숙련도 / 관심도</span>
            </div>
            <div className="space-y-2">
              {data.fields.map((field) => (
                <Button
                  variant="selection"
                  size="lg"
                  key={field.fieldId}
                  aria-pressed={selected?.fieldId === field.fieldId}
                  onClick={() => setSelectedId(field.fieldId)}
                  className="flex w-full items-center justify-between gap-2 text-left aria-[pressed=false]:border-line focus-visible:outline-2 focus-visible:outline-ink"
                >
                  <span className="font-bold">
                    {field.fieldName} <span className="text-xs text-muted">Lv.{field.level}</span>
                  </span>
                  <span className="tabular-nums">
                    <span className="font-bold text-point-ink">{Math.trunc(field.proficiencyScore)}</span>
                    <span className="text-muted"> / </span>
                    <span className="text-success-ink">{field.interestScore}</span>
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </div>
        {selected && (
          // 왼쪽에 분야와 푼 횟수, 오른쪽에 다음 레벨까지의 진행. 좁으면 위아래로 쌓는다
          <div className="mt-5 grid gap-x-6 gap-y-3 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] sm:items-center">
            <div>
              <h3 className="flex items-center gap-2 font-extrabold">
                {selected.fieldName}
                <Badge tone="blue">Lv.{selected.level}</Badge>
              </h3>
              <p className="mt-2 text-sm text-label">
                연습 {selected.practiceCount}회 · 실무 {selected.companyCount}회 · 통과 {selected.passedCount}회
              </p>
            </div>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm text-muted">
                <p>
                  {!selected.evaluated
                    ? '첫 정상 평가를 완료하면 Lv.1이 돼요.'
                    : selected.nextLevel === null
                      ? '최고 레벨에 도달했어요.'
                      : `Lv.${selected.nextLevel}까지 숙련도 ${remainingScore}점이 더 필요해요.`}
                </p>
                {selected.evaluated && selected.nextLevel !== null && (
                  <span className="ml-auto tabular-nums">
                    {Math.trunc(selected.proficiencyScore)} / {Math.trunc(selected.nextLevelScore)}
                  </span>
                )}
              </div>
              <div
                role="progressbar"
                aria-label={`${selected.fieldName} 다음 레벨까지의 진행`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.trunc(getLevelProgress(selected))}
                className="mt-2 h-2 overflow-hidden rounded-full bg-field"
              >
                <div className="h-full rounded-full bg-point-ink" style={{ width: `${getLevelProgress(selected)}%` }} />
              </div>
            </div>
          </div>
        )}
        {data.updatedAt && (
          <p className="mt-3 text-right text-xs text-muted">
            최근 역량 반영 · {data.updatedAt.slice(0, 16).replace('T', ' ')} (한국 시간)
          </p>
        )}
      </MyPageCard>
      <GrowthSummaryCard />
    </StatisticsPanel>
  )
}
