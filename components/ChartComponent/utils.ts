import type { EChartsOption } from 'echarts'

export const hasValidData = (options?: EChartsOption | null): boolean => {
  if (!options || !Array.isArray(options.series)) return false
  return options.series.some((s: any) => Array.isArray(s.data) && s.data.length > 0)
}
