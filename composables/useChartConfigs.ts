import { computed, type Ref } from 'vue'
import type { EChartsOption } from 'echarts'

export interface ChartConfigOptions {
  showChartTitle?: boolean
}

/**
 * Builds reactive ECharts configurations for the product sales deck.
 */
export function useChartConfigs(
  productNames: Ref<string[]>,
  productPrices: Ref<number[]>,
  options: ChartConfigOptions = {}
) {
  const showChartTitle = options.showChartTitle ?? true

  const aggregatedPieData = computed(() => {
    const map = new Map<string, number>()
    productNames.value.forEach((name, index) => {
      const price = Number(productPrices.value[index] ?? 0)
      map.set(name, Number(((map.get(name) ?? 0) + price).toFixed(2)))
    })
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  })

  const sharedAxisOptions = computed(() => ({
    grid: {
      top: showChartTitle ? 70 : 35,
      left: 75,
      right: 30,
      bottom: 95,
    },
    xAxis: {
      type: 'category' as const,
      name: 'Product Name',
      nameLocation: 'middle' as const,
      nameGap: 65,
      data: productNames.value,
      axisLabel: {
        interval: 0,
        rotate: 20,
        overflow: 'truncate' as const,
        width: 95,
      },
    },
    yAxis: {
      type: 'value' as const,
      name: 'Sales Price ($)',
      nameLocation: 'middle' as const,
      nameGap: 50,
    },
  }))

  const chartConfigs = computed<EChartsOption[]>(() => [
    {
      title: {
        text: 'Product Sales Price (Pie)',
        left: 'center',
        padding: 16,
        show: showChartTitle,
      },
      tooltip: { trigger: 'item', formatter: '{b}: ${c} ({d}%)' },
      legend: {
        type: 'scroll',
        orient: 'horizontal',
        bottom: 10,
        padding: [8, 16],
      },
      series: [
        {
          type: 'pie',
          radius: '50%',
          center: ['50%', '46%'],
          data: aggregatedPieData.value,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    },
    {
      title: {
        text: 'Product Sales Price (Bar)',
        left: 'center',
        padding: 16,
        show: showChartTitle,
      },
      tooltip: { trigger: 'axis' },
      ...sharedAxisOptions.value,
      series: [
        {
          type: 'bar',
          data: productPrices.value,
          itemStyle: { color: '#5470C6', borderRadius: [4, 4, 0, 0] },
        },
      ],
    },
    {
      title: {
        text: 'Product Sales Price (Line)',
        left: 'center',
        padding: 16,
        show: showChartTitle,
      },
      tooltip: { trigger: 'axis' },
      ...sharedAxisOptions.value,
      series: [
        {
          type: 'line',
          data: productPrices.value,
          lineStyle: { color: '#5470C6', width: 2 },
          itemStyle: { color: '#5470C6' },
        },
      ],
    },
    {
      title: {
        text: 'Product Sales Price (Smooth Area Line)',
        left: 'center',
        padding: 16,
        show: showChartTitle,
      },
      tooltip: { trigger: 'axis' },
      ...sharedAxisOptions.value,
      series: [
        {
          type: 'line',
          data: productPrices.value,
          smooth: true,
          lineStyle: { color: '#5470C6', width: 2 },
          itemStyle: { color: '#5470C6' },
          areaStyle: { color: 'rgba(84, 112, 198, 0.2)' },
        },
      ],
    },
  ])

  return {
    aggregatedPieData,
    chartConfigs,
  }
}
