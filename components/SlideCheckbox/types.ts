import type { EChartsOption } from 'echarts'

export type Props = {
  options?: EChartsOption | null
  chartId: string
  checked: boolean
  disabled?: boolean
}

export type Emits = {
  'update:checked': [value: boolean]
}
