import type { ChartSeries } from '../../interfaces/Chart'

interface PieChartProps {
  series: ChartSeries[]
}

export function PieChart({ series }: PieChartProps) {
  const total = series.reduce((sum, item) => sum + (item.values[0] ?? 0), 0)
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, flexWrap: 'wrap', padding: '22px 0 8px' }}>
      <svg width="155" height="155" viewBox="0 0 42 42" role="img" aria-label="Gráfica circular">
        <circle cx="21" cy="21" r="15.9" fill="transparent" stroke="#26364b" strokeWidth="7" />
        {series.map((item, index) => {
          const value = item.values[0] ?? 0
          const length = total === 0 ? 0 : value / total * 100
          const previousLength = series.slice(0, index).reduce((sum, previous) => {
            const previousValue = previous.values[0] ?? 0
            return sum + (total === 0 ? 0 : previousValue / total * 100)
          }, 0)
          const dashOffset = 25 - previousLength
          return <circle key={item.name} cx="21" cy="21" r="15.9" fill="transparent" stroke={item.color} strokeWidth="7" strokeDasharray={`${length} ${100 - length}`} strokeDashoffset={dashOffset}><title>{`${item.name}: ${value}`}</title></circle>
        })}
        <text x="21" y="20" textAnchor="middle" fill="white" fontSize="5" fontWeight="600">{total}</text>
        <text x="21" y="25" textAnchor="middle" fill="#a7b4c5" fontSize="2.7">medidores</text>
      </svg>
      <div className="chart-legend" style={{ display: 'grid', margin: 0 }}>
        {series.map((item) => <span className="legend-item" key={item.name}><i className="legend-dot" style={{ background: item.color }} />{item.name}<strong style={{ color: 'white', marginLeft: 5 }}>{item.values[0]}</strong></span>)}
      </div>
    </div>
  )
}
