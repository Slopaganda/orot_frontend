import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'

export default function CompetencyRadar({ fields, series, label }) {
  return (
    <div role="img" aria-label={label} className="h-[300px] min-w-0 sm:h-[360px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 360, height: 360 }}>
        <RadarChart data={fields} outerRadius="65%" accessibilityLayer>
          <PolarGrid stroke="var(--color-line)" />
          <PolarAngleAxis dataKey="fieldName" tick={{ fill: 'var(--color-label)', fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 100]} tickCount={6} tick={false} axisLine={false} />
          <Tooltip formatter={(value, name) => [`${Math.trunc(Number(value))}점`, name]} />
          {series.map((item) => (
            <Radar
              key={item.key}
              dataKey={item.key}
              name={item.name}
              stroke={item.color}
              fill={item.color}
              fillOpacity={0.12}
              strokeWidth={2}
              strokeDasharray={item.dashed ? '5 4' : undefined}
              isAnimationActive={false}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
