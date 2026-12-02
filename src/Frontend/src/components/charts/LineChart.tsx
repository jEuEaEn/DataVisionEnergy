import type { ChartProps } from '../../interfaces/Chart'

export function LineChart({ labels, series, height = 220 }: ChartProps) {
  const width = 620
  const padding = { top: 14, right: 12, bottom: 28, left: 36 }
  const values = series.flatMap((item) => item.values)
  const max = Math.max(...values, 1) * 1.15
  const x = (index: number) => padding.left + index * (width - padding.left - padding.right) / Math.max(labels.length - 1, 1)
  const y = (value: number) => padding.top + (height - padding.top - padding.bottom) * (1 - value / max)

  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfica de líneas">
      {[0, 1, 2, 3].map((line) => {
        const lineY = padding.top + line * (height - padding.top - padding.bottom) / 3
        return <g key={line}><line x1={padding.left} x2={width - padding.right} y1={lineY} y2={lineY} stroke="#2a3a50" strokeDasharray="3 5" /><text x="0" y={lineY + 4} fill="#718198" fontSize="9">{Math.round(max * (1 - line / 3))}</text></g>
      })}
      {labels.map((label, index) => <text key={label} x={x(index)} y={height - 5} fill="#718198" fontSize="9" textAnchor="middle">{label}</text>)}
      {series.map((item) => {
        const points = item.values.map((value, index) => `${x(index)},${y(value)}`).join(' ')
        return <g key={item.name}><polyline points={points} fill="none" stroke={item.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />{item.values.map((value, index) => <circle key={`${item.name}-${index}`} cx={x(index)} cy={y(value)} r="3" fill={item.color}><title>{`${item.name}: ${value}`}</title></circle>)}</g>
      })}
    </svg>
  )
}
