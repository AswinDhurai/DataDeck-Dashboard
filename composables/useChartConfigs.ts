import { computed, type Ref } from 'vue'
import type { EChartsOption } from 'echarts'
import type { ProductRecord } from './useProductClient'
import type { D3ChartConfig, D3ChartDatum, D3ChartVariant } from '~/components/D3ChartComponent/types'
import {
  CHART_COLORS,
  CHART_FONT_FAMILY,
  CHART_TEXT_COLORS,
  CHART_TOOLTIP_STYLE,
} from '~/utils/chartTheme'

export interface ChartConfigOptions {
  showChartTitle?: boolean
}

export type ChartVariantId =
  | 'pie'
  | 'bar'
  | 'line'
  | 'area'
  | D3ChartVariant

export interface DeckSlideConfig {
  renderer: 'echarts' | 'd3'
  title: string
  chartType: ChartVariantId
  options?: EChartsOption
  d3Config?: D3ChartConfig
}

export interface ChartTypeChoice {
  type: ChartVariantId
  label: string
  library: 'echarts' | 'd3'
  slide: DeckSlideConfig
}

export interface ChartDataGroup {
  id: string
  title: string
  dataStructure: string
  description: string
  defaultType: ChartVariantId
  d3PresetType: ChartVariantId
  choices: ChartTypeChoice[]
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatUnifiedTooltipHtml(title: string, lines: string[]): string {
  const detailRows = lines
    .map(
      (line) =>
        `<div style="color:${CHART_TOOLTIP_STYLE.mutedTextColor};line-height:1.45;">${escapeHtml(line)}</div>`
    )
    .join('')
  return `<div style="font-family:${CHART_TOOLTIP_STYLE.fontFamily};font-size:${CHART_TOOLTIP_STYLE.fontSize}px;">
    <div style="font-weight:700;margin-bottom:4px;color:${CHART_TOOLTIP_STYLE.textColor};">${escapeHtml(title)}</div>
    ${detailRows}
  </div>`
}

function buildUnifiedTooltip(trigger: 'item' | 'axis', isPie = false) {
  return {
    trigger,
    backgroundColor: CHART_TOOLTIP_STYLE.backgroundColor,
    borderColor: CHART_TOOLTIP_STYLE.borderColor,
    borderWidth: CHART_TOOLTIP_STYLE.borderWidth,
    padding: CHART_TOOLTIP_STYLE.padding,
    textStyle: {
      color: CHART_TOOLTIP_STYLE.textColor,
      fontFamily: CHART_TOOLTIP_STYLE.fontFamily,
      fontSize: CHART_TOOLTIP_STYLE.fontSize,
    },
    extraCssText: `border-radius:${CHART_TOOLTIP_STYLE.borderRadius}px;box-shadow:${CHART_TOOLTIP_STYLE.boxShadow};`,
    formatter: (params: any) => {
      const item = Array.isArray(params) ? params[0] : params
      if (!item) return ''
      const name = String(item.name ?? '')
      const value = Number(item.value ?? 0)
      const lines = isPie
        ? [`Price: $${value.toFixed(2)}`, `Share: ${Number(item.percent ?? 0).toFixed(1)}%`]
        : [`Price: $${value.toFixed(2)}`]
      return formatUnifiedTooltipHtml(name, lines)
    },
  }
}

/**
 * Builds reactive ECharts and D3.js configurations and groups compatible chart
 * types by their underlying data structure.
 */
export function useChartConfigs(
  productNames: Ref<string[]>,
  productPrices: Ref<number[]>,
  options: ChartConfigOptions = {},
  products?: Ref<ProductRecord[]>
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

  const sharedTitleStyle = {
    fontFamily: CHART_FONT_FAMILY,
    fontSize: 18,
    fontWeight: 700,
    color: CHART_TEXT_COLORS.title,
  }

  const sharedAxisOptions = computed(() => ({
    textStyle: {
      fontFamily: CHART_FONT_FAMILY,
      color: CHART_TEXT_COLORS.axisLabel,
    },
    grid: {
      top: showChartTitle ? 62 : 28,
      left: 75,
      right: 30,
      bottom: 95,
    },
    xAxis: {
      type: 'category' as const,
      name: 'Product Name',
      nameLocation: 'middle' as const,
      nameGap: 65,
      nameTextStyle: {
        fontFamily: CHART_FONT_FAMILY,
        fontSize: 12,
        fontWeight: 600,
        color: CHART_TEXT_COLORS.axisTitle,
      },
      data: productNames.value,
      axisLabel: {
        interval: 0,
        rotate: 20,
        overflow: 'truncate' as const,
        width: 95,
        fontFamily: CHART_FONT_FAMILY,
        fontSize: 11,
        color: CHART_TEXT_COLORS.axisLabel,
      },
      axisLine: {
        lineStyle: { color: CHART_TEXT_COLORS.gridLine },
      },
    },
    yAxis: {
      type: 'value' as const,
      name: 'Sales Price ($)',
      nameLocation: 'middle' as const,
      nameGap: 50,
      nameTextStyle: {
        fontFamily: CHART_FONT_FAMILY,
        fontSize: 12,
        fontWeight: 600,
        color: CHART_TEXT_COLORS.axisTitle,
      },
      axisLabel: {
        fontFamily: CHART_FONT_FAMILY,
        fontSize: 11,
        color: CHART_TEXT_COLORS.axisLabel,
        formatter: '${value}',
      },
      splitLine: {
        lineStyle: { color: CHART_TEXT_COLORS.gridLine, type: 'dashed' as const },
      },
    },
  }))

  const chartConfigs = computed<EChartsOption[]>(() => [
    {
      color: CHART_COLORS,
      textStyle: {
        fontFamily: CHART_FONT_FAMILY,
        color: CHART_TEXT_COLORS.axisLabel,
      },
      title: {
        text: 'Product Sales Price (Pie)',
        left: 'center',
        top: 8,
        padding: 8,
        show: showChartTitle,
        textStyle: sharedTitleStyle,
      },
      tooltip: buildUnifiedTooltip('item', true),
      legend: {
        type: 'scroll',
        orient: 'horizontal',
        bottom: 10,
        padding: [8, 16],
        textStyle: {
          fontFamily: CHART_FONT_FAMILY,
          fontSize: 11,
          color: CHART_TEXT_COLORS.axisTitle,
        },
      },
      series: [
        {
          type: 'pie',
          radius: '50%',
          center: ['50%', '46%'],
          data: aggregatedPieData.value,
          label: {
            fontFamily: CHART_FONT_FAMILY,
            fontSize: 11,
            color: CHART_TEXT_COLORS.axisTitle,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(15, 23, 42, 0.35)',
            },
          },
        },
      ],
    },
    {
      color: CHART_COLORS,
      title: {
        text: 'Product Sales Price (Bar)',
        left: 'center',
        top: 8,
        padding: 8,
        show: showChartTitle,
        textStyle: sharedTitleStyle,
      },
      tooltip: buildUnifiedTooltip('axis'),
      ...sharedAxisOptions.value,
      series: [
        {
          type: 'bar',
          data: productPrices.value,
          itemStyle: { color: CHART_TEXT_COLORS.primarySeries, borderRadius: [4, 4, 0, 0] },
        },
      ],
    },
    {
      color: CHART_COLORS,
      title: {
        text: 'Product Sales Price (Line)',
        left: 'center',
        top: 8,
        padding: 8,
        show: showChartTitle,
        textStyle: sharedTitleStyle,
      },
      tooltip: buildUnifiedTooltip('axis'),
      ...sharedAxisOptions.value,
      series: [
        {
          type: 'line',
          data: productPrices.value,
          lineStyle: { color: CHART_TEXT_COLORS.primarySeries, width: 2.5 },
          itemStyle: { color: CHART_TEXT_COLORS.primarySeries },
        },
      ],
    },
    {
      color: CHART_COLORS,
      title: {
        text: 'Product Sales Price (Smooth Area Line)',
        left: 'center',
        top: 8,
        padding: 8,
        show: showChartTitle,
        textStyle: sharedTitleStyle,
      },
      tooltip: buildUnifiedTooltip('axis'),
      ...sharedAxisOptions.value,
      series: [
        {
          type: 'line',
          data: productPrices.value,
          smooth: true,
          lineStyle: { color: CHART_TEXT_COLORS.primarySeries, width: 2.5 },
          itemStyle: { color: CHART_TEXT_COLORS.primarySeries },
          areaStyle: { color: CHART_TEXT_COLORS.areaFill },
        },
      ],
    },
  ])

  const d3Dataset = computed<D3ChartDatum[]>(() => {
    if (products && products.value.length > 0) {
      return products.value.map((p) => ({
        title: p.title,
        price: p.price,
        category: p.category,
        rating: p.rating,
        stock: p.stock,
        discountPercentage: p.discountPercentage,
      }))
    }

    return productNames.value.map((name, idx) => ({
      title: name,
      price: Number(productPrices.value[idx] ?? 0),
      category: 'General',
      rating: 4.2,
      stock: 30,
      discountPercentage: 10,
    }))
  })

  function makeD3Slide(variant: D3ChartVariant, title: string): DeckSlideConfig {
    return {
      renderer: 'd3',
      chartType: variant,
      title,
      d3Config: {
        variant,
        title,
        showTitle: showChartTitle,
        data: d3Dataset.value,
      },
    }
  }

  const chartGroups = computed<ChartDataGroup[]>(() => {
    const [pieOpt, barOpt, lineOpt, areaOpt] = chartConfigs.value

    return [
      {
        id: 'group-categorical',
        title: 'Categorical & Hierarchical Share',
        dataStructure: 'category × product × price',
        description: 'Part-to-whole and nested category breakdown across the product catalog.',
        defaultType: 'pie',
        d3PresetType: 'sunburst',
        choices: [
          {
            type: 'pie',
            label: 'Pie',
            library: 'echarts',
            slide: { renderer: 'echarts', chartType: 'pie', title: 'Product Sales Price (Pie)', options: pieOpt },
          },
          {
            type: 'treemap',
            label: 'Treemap',
            library: 'd3',
            slide: makeD3Slide('treemap', 'Category & Product Value (D3 Treemap)'),
          },
          {
            type: 'sunburst',
            label: 'Sunburst',
            library: 'd3',
            slide: makeD3Slide('sunburst', 'Category Hierarchy (D3 Sunburst)'),
          },
          {
            type: 'circlePack',
            label: 'Circle Pack',
            library: 'd3',
            slide: makeD3Slide('circlePack', 'Nested Category Clusters (D3 Circle Pack)'),
          },
          {
            type: 'donut',
            label: 'Donut',
            library: 'd3',
            slide: makeD3Slide('donut', 'Category Share KPI (D3 Donut)'),
          },
        ],
      },
      {
        id: 'group-ranking',
        title: 'Product Ranking & Discounts',
        dataStructure: 'product × price & discount %',
        description: 'Compare product price rankings, radial proportions, and list-vs-discounted spreads.',
        defaultType: 'bar',
        d3PresetType: 'lollipop',
        choices: [
          {
            type: 'bar',
            label: 'Bar',
            library: 'echarts',
            slide: { renderer: 'echarts', chartType: 'bar', title: 'Product Sales Price (Bar)', options: barOpt },
          },
          {
            type: 'radialBar',
            label: 'Radial Bar',
            library: 'd3',
            slide: makeD3Slide('radialBar', 'Product Price Comparison (D3 Radial Bar)'),
          },
          {
            type: 'lollipop',
            label: 'Lollipop',
            library: 'd3',
            slide: makeD3Slide('lollipop', 'Ranked Product Prices (D3 Lollipop)'),
          },
          {
            type: 'dumbbell',
            label: 'Dumbbell',
            library: 'd3',
            slide: makeD3Slide('dumbbell', 'List vs. Discounted Price (D3 Dumbbell)'),
          },
        ],
      },
      {
        id: 'group-sequential',
        title: 'Sequential Trend & Contributions',
        dataStructure: 'ordered items × cumulative value',
        description: 'Inspect sequential price curves, step transitions, and cumulative catalog contributions.',
        defaultType: 'line',
        d3PresetType: 'waterfall',
        choices: [
          {
            type: 'line',
            label: 'Line',
            library: 'echarts',
            slide: { renderer: 'echarts', chartType: 'line', title: 'Product Sales Price (Line)', options: lineOpt },
          },
          {
            type: 'area',
            label: 'Smooth Area',
            library: 'echarts',
            slide: { renderer: 'echarts', chartType: 'area', title: 'Product Sales Price (Smooth Area Line)', options: areaOpt },
          },
          {
            type: 'waterfall',
            label: 'Waterfall',
            library: 'd3',
            slide: makeD3Slide('waterfall', 'Cumulative Value Bridge (D3 Waterfall)'),
          },
          {
            type: 'stepArea',
            label: 'Step Area',
            library: 'd3',
            slide: makeD3Slide('stepArea', 'Step Price vs. Average (D3 Step Area)'),
          },
        ],
      },
      {
        id: 'group-multivariate',
        title: 'Multi-Variate Performance Matrix',
        dataStructure: 'price × rating × stock × discount',
        description: 'Explore multi-dimensional correlations across pricing, ratings, inventory, and discounts.',
        defaultType: 'bubble',
        d3PresetType: 'heatmap',
        choices: [
          {
            type: 'bubble',
            label: 'Bubble',
            library: 'd3',
            slide: makeD3Slide('bubble', 'Price vs. Rating & Stock (D3 Bubble)'),
          },
          {
            type: 'radar',
            label: 'Radar',
            library: 'd3',
            slide: makeD3Slide('radar', 'Top Products 4-Metric Profile (D3 Radar)'),
          },
          {
            type: 'parallel',
            label: 'Parallel Coords',
            library: 'd3',
            slide: makeD3Slide('parallel', 'Multi-Metric Flow (D3 Parallel Coords)'),
          },
          {
            type: 'heatmap',
            label: 'Heatmap',
            library: 'd3',
            slide: makeD3Slide('heatmap', 'Normalized Metric Matrix (D3 Heatmap)'),
          },
        ],
      },
    ]
  })

  function resolveGroupSlide(group: ChartDataGroup, selectedType?: string): DeckSlideConfig {
    const match = group.choices.find((c) => c.type === selectedType)
    const baseSlide = (match ?? group.choices[0]).slide
    const dataTitle = group.title

    if (baseSlide.renderer === 'd3' && baseSlide.d3Config) {
      return {
        ...baseSlide,
        title: dataTitle,
        d3Config: {
          ...baseSlide.d3Config,
          title: dataTitle,
        },
      }
    }

    if (baseSlide.options) {
      const existingTitle = (baseSlide.options.title && typeof baseSlide.options.title === 'object' && !Array.isArray(baseSlide.options.title))
        ? baseSlide.options.title
        : {}
      return {
        ...baseSlide,
        title: dataTitle,
        options: {
          ...baseSlide.options,
          title: {
            ...existingTitle,
            text: dataTitle,
          },
        },
      }
    }

    return {
      ...baseSlide,
      title: dataTitle,
    }
  }

  const deckSlides = computed<DeckSlideConfig[]>(() =>
    chartGroups.value.map((group) => resolveGroupSlide(group, group.defaultType))
  )

  return {
    aggregatedPieData,
    chartConfigs,
    chartGroups,
    resolveGroupSlide,
    deckSlides,
  }
}
