import type { ChartProps } from '../../interfaces/Chart'

export function BarChart({ labels, series, height = 220 }: ChartProps) {
  const width = 620
  const padding = { top: 12, right: 12, bottom: 28, left: 34 }
  const max = Math.max(...series.flatMap((item) => item.values), 1) * 1.15
  const plotWidth = width - padding.left - padding.right
  const groupWidth = plotWidth / labels.length
  const barWidth = Math.min(20, groupWidth / (series.length + 1))
  const plotHeight = height - padding.top - padding.bottom
  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Gráfica de barras">
      {[0, 1, 2, 3].map((line) => {
        const yy = padding.top + line * plotHeight / 3
        return <g key={line}><line x1={padding.left} x2={width - padding.right} y1={yy} y2={yy} stroke="#2a3a50" strokeDasharray="3 5" /><text x="0" y={yy + 4} fill="#718198" fontSize="9">{Math.round(max * (1 - line / 3))}</text></g>
      })}
      {labels.map((label, index) => <text key={label} x={padding.left + groupWidth * (index + .5)} y={height - 5} fill="#718198" fontSize="9" textAnchor="middle">{label}</text>)}
      {series.flatMap((item, seriesIndex) => item.values.map((value, index) => {
        const barHeight = value / max * plotHeight
        return <rect key={`${item.name}-${index}`} x={padding.left + groupWidth * index + (groupWidth - barWidth * series.length) / 2 + barWidth * seriesIndex} y={padding.top + plotHeight - barHeight} width={barWidth - 3} height={barHeight} rx="3" fill={item.color}><title>{`${item.name}: ${value}`}</title></rect>
      }))}
    </svg>
  )
}
