import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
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

function Metric({ label, children, description }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-xs font-bold text-muted">{label}</p>
      <p className="my-1 text-2xl font-extrabold tabular-nums">{children}</p>
      <p className="text-xs text-muted">{description}</p>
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
  const remainingScore =
    selected?.nextLevelScore == null
      ? 0
      : Math.max(0, Math.trunc(selected.nextLevelScore) - Math.trunc(selected.proficiencyScore))

  return (
    <StatisticsPanel
      label="내 육각형"
      header={
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric label="평가 완료" description={`연습 ${count.practiceCount} · 실무 ${count.companyCount}`}>
            {count.evaluatedCount}
            <span className="ml-1 text-sm text-muted">건</span>
          </Metric>
          <Metric
            label="주력 분야"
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
            description={primary ? `${primary.fieldName} 숙련도 기준` : '평가가 반영되면 확인할 수 있어요.'}
          >
            {growth > 0 ? '+' : ''}
            {growth}
            <span className="ml-1 text-sm text-muted">점</span>
          </Metric>
        </div>
      }
    >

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
          <div className="mt-5 rounded-xl border border-line bg-canvas p-4">
            <h3 className="font-extrabold">
              {selected.fieldName} <span className="ml-1 text-sm text-muted">Lv.{selected.level}</span>
            </h3>
            <p className="mt-2 text-sm text-label">
              연습 {selected.practiceCount}회 · 실무 {selected.companyCount}회 · 통과 {selected.passedCount}회
            </p>
            <p className="mt-2 text-sm text-muted">
              {!selected.evaluated
                ? '첫 정상 평가를 완료하면 Lv.1이 돼요.'
                : selected.nextLevel === null
                  ? '최고 레벨에 도달했어요.'
                  : `Lv.${selected.nextLevel}까지 숙련도 ${remainingScore}점이 더 필요해요.`}
            </p>
            <div
              role="progressbar"
              aria-label={`${selected.fieldName} 숙련도`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.trunc(selected.proficiencyScore)}
              className="mt-3 h-2 overflow-hidden rounded-full bg-field"
            >
              <div className="h-full rounded-full bg-point-ink" style={{ width: `${selected.proficiencyScore}%` }} />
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
