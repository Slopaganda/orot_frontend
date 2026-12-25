import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import Button from '../../../../../components/ui/Button.jsx'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import UnderlineTabs from '../../../../../components/ui/UnderlineTabs.jsx'
import { useMyStatisticsHistory } from '../../../../../hooks/useStatistics.js'
import MyPageCard from '../MyPageCard.jsx'
import CompetencyRadar from './CompetencyRadar.jsx'
import StatisticsControls from './StatisticsControls.jsx'
import StatisticsPanel from './StatisticsPanel.jsx'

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

const PERIODS = [
  { value: 'WEEK', label: '주간' },
  { value: 'MONTH', label: '월간' },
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
    <StatisticsPanel label="내 역량 변화">
      {data && !query.isError && !data.comparison.some((field) => field.current.evaluated) && (
        <Message>아직 역량 이력이 없어요. 평가가 반영되면 변화 추이를 확인할 수 있어요.</Message>
      )}
      {/* 토글이 든 카드는 불러오는 중이나 오류일 때도 남겨야 기간과 지표를 다시 바꿀 수 있다 */}
      <MyPageCard>
        <h2 className="text-xl font-extrabold">육각형 비교</h2>
        <p className="mt-1 text-sm text-muted">
          {previousLabel} 대비 현재의 {name}를 비교해요.
        </p>
        {/* 기간 탭(왼쪽)과 지표 버튼(오른쪽). 연습 기록처럼 한 줄 아래에 선을 긋고, 좁으면 버튼이 아랫줄로 내려간다 */}
        <div className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-line">
          <UnderlineTabs
            label="비교 기간"
            idPrefix="growth-period-tab"
            tabs={PERIODS}
            value={period}
            onChange={setPeriod}
            panelId="growth-compare"
          />
          <div className="pb-1">
            <StatisticsControls label="역량 변화 지표" value={metric} onChange={setMetric} options={METRICS} />
          </div>
        </div>
        <div
          id="growth-compare"
          role="tabpanel"
          aria-labelledby={`growth-period-tab-${period === 'WEEK' ? '주간' : '월간'}`}
        >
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
            <div className="mt-3 grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:items-center">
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
              <div className="min-w-0">
                <div aria-hidden="true" className="mb-2 flex text-xs font-bold text-muted">
                  <span className="flex-1">분야별 변화</span>
                  <span className="w-16 text-right">{previousLabel}</span>
                  <span className="w-14 text-right">현재</span>
                  <span className="w-16 pr-5 text-right">변화</span>
                </div>
                {/* 내 육각형의 분야별 점수처럼 한 분야를 테두리 있는 한 칸으로 보여 준다 */}
                <table className="-my-2 w-full border-separate border-spacing-x-0 border-spacing-y-2 text-[15px] tabular-nums">
                  <caption className="sr-only">분야별 {name} 변화</caption>
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">분야</th>
                      <th scope="col">{previousLabel}</th>
                      <th scope="col">현재</th>
                      <th scope="col">변화</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.comparison.map((field) => {
                      const previous = Math.trunc(field.previous[metric])
                      const current = Math.trunc(field.current[metric])
                      const change = current - previous
                      return (
                        <tr key={field.current.fieldId} className="*:border-y *:border-line *:py-3">
                          <th scope="row" className="rounded-l-xl border-l pl-5 text-left font-bold">
                            {field.current.fieldName}
                          </th>
                          <td className="w-16 text-right text-muted">{previous}</td>
                          <td className="w-14 text-right font-bold">{current}</td>
                          <td
                            className={`w-16 rounded-r-xl border-r pr-5 text-right font-bold ${change > 0 ? 'text-success-ink' : change < 0 ? 'text-error-ink' : 'text-muted'}`}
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
          )}
        </div>
      </MyPageCard>
      {data && !query.isError && (
        <MyPageCard>
          <h2 className="text-xl font-extrabold">분야별 변화 추이</h2>
          <p className="mt-1 text-sm text-muted">
            {period === 'WEEK' ? '최근 7일' : '최근 6개월'} · 누적 {name} 기준
          </p>
          <div role="group" aria-label="추이를 볼 분야" className="mt-4 flex flex-wrap gap-2">
            <FieldChip
              as="button"
              name="전체"
              aria-pressed={selectedField === null}
              onClick={() => setSelectedField(null)}
            />
            {data.comparison.map((field) => (
              <FieldChip
                as="button"
                key={field.current.fieldId}
                name={field.current.fieldName}
                aria-pressed={selectedField === field.current.fieldId}
                onClick={() => setSelectedField(field.current.fieldId)}
              />
            ))}
          </div>
          <div
            role="img"
            aria-label={`분야별 ${name} 추이. 아래 표에서도 확인할 수 있어요.`}
            className="mt-4 h-[280px] min-w-0"
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 600, height: 280 }}>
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
          <details className="mt-3 text-[13px] text-muted">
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
      )}
    </StatisticsPanel>
  )
}
