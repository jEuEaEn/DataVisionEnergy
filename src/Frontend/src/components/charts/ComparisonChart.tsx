import type { ChartProps } from '../../interfaces/Chart'
import { LineChart } from './LineChart'

export function ComparisonChart({ labels, series, height }: ChartProps) {
  return (
    <div>
      <LineChart labels={labels} series={series} height={height} />
      <div className="chart-legend">{series.map((item) => <span className="legend-item" key={item.name}><i className="legend-dot" style={{ background: item.color }} />{item.name}</span>)}</div>
    </div>
  )
}
