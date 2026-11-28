import { describe, it, expect } from 'vitest'
import { ref } from 'vue'
import { useChartConfigs } from './useChartConfigs'

describe('useChartConfigs', () => {
  it('generates pie, bar, line, and smooth area chart configurations', () => {
    const names = ref(['Shirt', 'Jeans', 'Shirt'])
    const prices = ref([20, 50, 30])

    const { aggregatedPieData, chartConfigs } = useChartConfigs(names, prices)

    expect(aggregatedPieData.value).toEqual([
      { name: 'Shirt', value: 50 },
      { name: 'Jeans', value: 50 },
    ])

    expect(chartConfigs.value).toHaveLength(4)
    expect((chartConfigs.value[0].series as any)[0].type).toBe('pie')
    expect((chartConfigs.value[1].series as any)[0].type).toBe('bar')
    expect((chartConfigs.value[2].series as any)[0].type).toBe('line')
    expect((chartConfigs.value[3].series as any)[0].smooth).toBe(true)
  })

  it('respects showChartTitle=false option and reacts to ref updates', () => {
    const names = ref(['Hat'])
    const prices = ref([15])

    const { chartConfigs } = useChartConfigs(names, prices, { showChartTitle: false })
    expect((chartConfigs.value[0].title as any).show).toBe(false)

    names.value = ['Hat', 'Scarf']
    prices.value = [15, 25]
    expect((chartConfigs.value[1].xAxis as any).data).toEqual(['Hat', 'Scarf'])
    expect((chartConfigs.value[1].series as any)[0].data).toEqual([15, 25])
  })
})
