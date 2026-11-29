import type { EChartsOption } from 'echarts'
import type { D3ChartConfig } from '~/components/D3ChartComponent/types'
import type { SlideTemplateId } from '~/utils/slideTemplates'

export type Props = {
  options?: EChartsOption | null
  d3Config?: D3ChartConfig | null
  renderer?: 'echarts' | 'd3'
  chartId: string
  checked: boolean
  disabled?: boolean
  templateId?: SlideTemplateId
  title?: string
  slideNumber?: number
  totalSlides?: number
}

export type Emits = {
  'update:checked': [value: boolean]
}
