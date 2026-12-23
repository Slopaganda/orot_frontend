import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { useMyStatisticsHistory } from '../../../../../hooks/useStatistics.js'
import MyPageCard from '../MyPageCard.jsx'
import CompetencyRadar from './CompetencyRadar.jsx'
import StatisticsControls from './StatisticsControls.jsx'

const COLORS = [
  'var(--color-point-ink)',
  'var(--color-success-ink)',
  'var(--color-violet-ink)',
  'var(--color-job-devops-ink)',
  'var(--color-job-ai-ink)',
  'var(--color-job-security-ink)',
]
const METRICS = [
  { value: 'proficiencyScore', label: '숙련도' },
  { value: 'interestScore', label: '관심도' },
]

export default function GrowthTab() {
  const [period, setPeriod] = useState('MONTH')
  const [metric, setMetric] = useState('proficiencyScore')
  const [selectedField, setSelectedField] = useState(null)
  const query = useMyStatisticsHistory(period)
  const data = query.data
  const name = metric === 'proficiencyScore' ? '숙련도' : '관심도'
  const previousLabel = period === 'WEEK' ? '일주일 전' : '한 달 전'

  return (
    <div className="space-y-5 break-keep">
      <div className="flex flex-wrap justify-between gap-3">
        <StatisticsControls
          label="비교 기간"
          value={period}
          onChange={setPeriod}
          options={[
            { value: 'WEEK', label: '주간' },
            { value: 'MONTH', label: '월간' },
          ]}
        />
        <StatisticsControls label="역량 변화 지표" value={metric} onChange={setMetric} options={METRICS} />
      </div>
      {query.isPending && <Message>역량 변화를 불러오는 중이에요.</Message>}
      {query.isError && (
        <Message>
          역량 변화를 불러오지 못했어요.
          {query.error.response?.status !== 404 && (
            <Button variant="outline" onClick={() => query.refetch()}>
              다시 불러오기
            </Button>
          )}
        </Message>
      )}
      {data && !query.isError && (
        <>
          {!data.comparison.some((field) => field.current.evaluated) && (
            <Message>아직 역량 이력이 없어요. 평가가 반영되면 변화 추이를 확인할 수 있어요.</Message>
          )}
          <MyPageCard>
            <h2 className="text-xl font-extrabold">육각형 비교</h2>
            <p className="mt-1 text-sm text-muted">
              {previousLabel} 대비 현재의 {name}를 비교해요.
            </p>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:items-center">
              <div className="min-w-0">
                <CompetencyRadar
                  fields={data.comparison.map((field) => ({
                    fieldName: field.current.fieldName,
                    current: field.current[metric],
                    previous: field.previous[metric],
                  }))}
                  series={[
                    { key: 'previous', name: previousLabel, color: 'var(--color-muted)', dashed: true },
                    { key: 'current', name: '현재', color: 'var(--color-point-ink)' },
                  ]}
                  label={`${previousLabel} 대비 현재 ${name} 비교. 분야별 값은 표에서 확인할 수 있어요.`}
                />
                <div className="flex justify-center gap-5 text-xs font-bold">
                  <span className="text-point-ink">━ 현재</span>
                  <span className="text-muted">┄ {previousLabel}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm tabular-nums">
                  <caption className="sr-only">분야별 {name} 변화</caption>
                  <thead>
                    <tr className="border-b border-line text-xs text-muted">
                      <th className="py-3">분야</th>
                      <th className="text-right">{previousLabel}</th>
                      <th className="text-right">현재</th>
                      <th className="text-right">변화</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.comparison.map((field) => {
                      const previous = Math.trunc(field.previous[metric])
                      const current = Math.trunc(field.current[metric])
                      const change = current - previous
                      return (
                        <tr key={field.current.fieldId} className="border-b border-line last:border-0">
                          <th scope="row" className="py-3 font-bold">
                            {field.current.fieldName}
                          </th>
                          <td className="text-right text-muted">{previous}</td>
                          <td className="text-right font-bold">{current}</td>
                          <td
                            className={`text-right font-bold ${change > 0 ? 'text-success-ink' : change < 0 ? 'text-error-ink' : 'text-muted'}`}
                          >
                            {change > 0 ? '+' : ''}
                            {change}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </MyPageCard>
          <MyPageCard>
            <h2 className="text-xl font-extrabold">분야별 변화 추이</h2>
            <p className="mt-1 text-sm text-muted">
              {period === 'WEEK' ? '최근 7일' : '최근 6개월'} · 누적 {name} 기준
            </p>
            <div role="group" aria-label="추이를 볼 분야" className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={selectedField === null}
                onClick={() => setSelectedField(null)}
                className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-bold ${selectedField === null ? 'border-point-line bg-point-bg text-point-ink' : 'border-line text-muted'}`}
              >
                전체
              </button>
              {data.comparison.map((field, index) => (
                <button
                  key={field.current.fieldId}
                  type="button"
                  aria-pressed={selectedField === field.current.fieldId}
                  onClick={() => setSelectedField(field.current.fieldId)}
                  className={`min-h-9 cursor-pointer rounded-lg border px-3 text-xs font-bold ${selectedField === field.current.fieldId ? 'border-point-line bg-point-bg' : 'border-line'}`}
                  style={{ color: COLORS[index % COLORS.length] }}
                >
                  {field.current.fieldName}
                </button>
              ))}
            </div>
            <div
              role="img"
              aria-label={`분야별 ${name} 추이. 아래 표에서도 확인할 수 있어요.`}
              className="mt-4 h-[280px] min-w-0"
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
                minWidth={0}
                initialDimension={{ width: 600, height: 280 }}
              >
                <LineChart
                  accessibilityLayer
                  margin={{ top: 10, right: 12, left: -20, bottom: 5 }}
                  data={data.points.map((point) =>
                    Object.fromEntries([
                      ['date', point.at.slice(0, 10)],
                      ...point.fields.map((field) => [`field_${field.fieldId}`, field[metric]]),
                    ]),
                  )}
                >
                  <CartesianGrid stroke="var(--color-line)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => (period === 'WEEK' ? date.slice(5) : date.slice(0, 7))}
                    tick={{ fontSize: 11, fill: 'var(--color-muted)' }}
                  />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                  <Tooltip formatter={(value, label) => [`${Math.trunc(Number(value))}점`, label]} />
                  {data.comparison
                    .filter((field) => selectedField === null || selectedField === field.current.fieldId)
                    .map((field) => {
                      const index = data.comparison.findIndex((item) => item.current.fieldId === field.current.fieldId)
                      return (
                        <Line
                          key={field.current.fieldId}
                          dataKey={`field_${field.current.fieldId}`}
                          name={field.current.fieldName}
                          type="linear"
                          stroke={COLORS[index % COLORS.length]}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          isAnimationActive={false}
                        />
                      )
                    })}
                </LineChart>
              </ResponsiveContainer>
            </div>
            <details className="mt-3 text-xs text-muted">
              <summary className="cursor-pointer">추이 수치 보기</summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full whitespace-nowrap text-right tabular-nums">
                  <caption className="sr-only">날짜별 {name} 수치</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="p-2 text-left">
                        날짜
                      </th>
                      {data.comparison.map((field) => (
                        <th key={field.current.fieldId} scope="col" className="p-2">
                          {field.current.fieldName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.points.map((point) => (
                      <tr key={point.at}>
                        <th scope="row" className="p-2 text-left">
                          {point.at.slice(0, 10)}
                        </th>
                        {point.fields.map((field) => (
                          <td key={field.fieldId} className="p-2">
                            {Math.trunc(field[metric])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </MyPageCard>
        </>
      )}
    </div>
  )
}
