export type D3ChartVariant =
  | 'bubble'
  | 'treemap'
  | 'radialBar'
  | 'sunburst'
  | 'circlePack'
  | 'donut'
  | 'lollipop'
  | 'dumbbell'
  | 'waterfall'
  | 'stepArea'
  | 'radar'
  | 'parallel'
  | 'heatmap'

export interface D3ChartDatum {
  title: string
  price: number
  category: string
  rating: number
  stock: number
  discountPercentage?: number
}

export interface D3ChartConfig {
  variant: D3ChartVariant
  title?: string
  showTitle?: boolean
  data: D3ChartDatum[]
}

export interface D3TooltipPayload {
  title: string
  lines: string[]
  x: number
  y: number
}

export interface D3ComponentProps {
  chartId: string
  config?: D3ChartConfig | null
}
