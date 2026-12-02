export interface ChartSeries {
  name: string
  color: string
  values: number[]
}

export interface ChartProps {
  labels: string[]
  series: ChartSeries[]
  height?: number
}
