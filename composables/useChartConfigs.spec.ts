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

  it('groups all 17 chart types into 4 data-structure groups and resolves selected types', () => {
    const names = ref(['Jacket', 'Tee'])
    const prices = ref([89, 25])
    const products = ref([
      { title: 'Jacket', price: 89, category: 'Outerwear', rating: 4.8, stock: 20, discountPercentage: 10 },
      { title: 'Tee', price: 25, category: 'Tops', rating: 4.2, stock: 70, discountPercentage: 5 },
    ])

    const { chartGroups, resolveGroupSlide } = useChartConfigs(names, prices, { showChartTitle: true }, products)

    expect(chartGroups.value).toHaveLength(4)
    const totalVariants = chartGroups.value.reduce((sum, g) => sum + g.choices.length, 0)
    expect(totalVariants).toBe(17)

    const resolvedSunburst = resolveGroupSlide(chartGroups.value[0], 'sunburst')
    expect(resolvedSunburst.renderer).toBe('d3')
    expect(resolvedSunburst.d3Config?.variant).toBe('sunburst')
    expect(resolvedSunburst.title).toBe(chartGroups.value[0].title)
    expect(resolvedSunburst.d3Config?.title).toBe(chartGroups.value[0].title)

    const resolvedPie = resolveGroupSlide(chartGroups.value[0], 'pie')
    expect(resolvedPie.title).toBe(chartGroups.value[0].title)
    expect((resolvedPie.options?.title as any)?.text).toBe(chartGroups.value[0].title)

    const resolvedHeatmap = resolveGroupSlide(chartGroups.value[3], 'heatmap')
    expect(resolvedHeatmap.renderer).toBe('d3')
    expect(resolvedHeatmap.d3Config?.variant).toBe('heatmap')
    expect(resolvedHeatmap.title).toBe(chartGroups.value[3].title)
  })
})
