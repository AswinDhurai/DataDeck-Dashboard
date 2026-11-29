import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import D3ChartComponent from './index.vue'
import type { D3ChartConfig, D3ChartVariant } from './types'

const SAMPLE_DATA = [
  { title: 'Jacket', price: 90, category: 'Outerwear', rating: 4.8, stock: 30, discountPercentage: 10 },
  { title: 'Tee', price: 25, category: 'Tops', rating: 4.3, stock: 80, discountPercentage: 5 },
  { title: 'Sneakers', price: 115, category: 'Footwear', rating: 4.9, stock: 42, discountPercentage: 15 },
]

function makeConfig(variant: D3ChartVariant, data = SAMPLE_DATA): D3ChartConfig {
  return {
    variant,
    title: `Test ${variant}`,
    showTitle: true,
    data,
  }
}

describe('D3ChartComponent', () => {
  it('renders bubble, treemap, and radialBar charts', async () => {
    const bubble = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-bubble', config: makeConfig('bubble') },
    })
    expect(bubble.findAll('g.d3-bubble-node')).toHaveLength(3)
    expect(bubble.find('.d3-legend').exists()).toBe(true)

    const treemap = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-treemap', config: makeConfig('treemap') },
    })
    expect(treemap.findAll('g.d3-treemap-group')).toHaveLength(3)
    expect(treemap.findAll('g.d3-treemap-leaf')).toHaveLength(3)

    const radial = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-radial', config: makeConfig('radialBar') },
    })
    expect(radial.findAll('path.d3-radial-arc')).toHaveLength(3)
    expect(radial.get('[data-testid="d3-chart-svg"]').text()).toContain('AVG PRICE')
  })

  it('renders all 10 new sophisticated D3 chart variants cleanly', async () => {
    const cases: Array<{ variant: D3ChartVariant; selector: string; minCount: number }> = [
      { variant: 'sunburst', selector: 'path.d3-sunburst-arc', minCount: 6 },
      { variant: 'circlePack', selector: 'g.d3-pack-leaf', minCount: 3 },
      { variant: 'donut', selector: 'path.d3-donut-slice', minCount: 3 },
      { variant: 'lollipop', selector: 'g.d3-lollipop-row', minCount: 3 },
      { variant: 'dumbbell', selector: 'g.d3-dumbbell-row', minCount: 3 },
      { variant: 'waterfall', selector: 'g.d3-waterfall-bar', minCount: 4 },
      { variant: 'stepArea', selector: 'circle.d3-step-point', minCount: 3 },
      { variant: 'radar', selector: 'path.d3-radar-area', minCount: 3 },
      { variant: 'parallel', selector: 'path.d3-parallel-line', minCount: 3 },
      { variant: 'heatmap', selector: 'g.d3-heatmap-cell', minCount: 12 },
    ]

    for (const testCase of cases) {
      const wrapper = await mountSuspended(D3ChartComponent, {
        props: { chartId: `d3-${testCase.variant}`, config: makeConfig(testCase.variant) },
      })
      expect(wrapper.findAll(testCase.selector).length).toBeGreaterThanOrEqual(testCase.minCount)
    }
  })

  it('shows unified interactive tooltip on hover and clears on mouseleave', async () => {
    const wrapper = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-bubble-hover', config: makeConfig('bubble') },
    })

    const firstCircle = wrapper.find('g.d3-bubble-node circle')
    await firstCircle.trigger('mouseenter')
    const tooltip = wrapper.get('[data-testid="d3-chart-tooltip"]')
    expect(tooltip.text()).toContain('Jacket')
    expect(tooltip.attributes('style')).toContain('rgba(15, 23, 42, 0.95)')

    await firstCircle.trigger('mouseleave')
    expect(wrapper.find('[data-testid="d3-chart-tooltip"]').exists()).toBe(false)
  })

  it('displays fallback text "No Data Available" when data is empty, null, or chartId is invalid', async () => {
    const emptyWrapper = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-empty', config: makeConfig('bubble', []) },
    })
    expect(emptyWrapper.get('[data-testid="d3-chart-fallback"]').text()).toBe('No Data Available')

    const nullWrapper = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-null', config: null },
    })
    expect(nullWrapper.get('[data-testid="d3-chart-fallback"]').text()).toBe('No Data Available')

    const invalidIdWrapper = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'invalid id!', config: makeConfig('bubble') },
    })
    expect(invalidIdWrapper.get('[data-testid="d3-chart-fallback"]').text()).toBe('No Data Available')
  })

  it('updates chart reactively when config changes', async () => {
    const wrapper = await mountSuspended(D3ChartComponent, {
      props: { chartId: 'd3-reactive', config: makeConfig('bubble') },
    })
    expect(wrapper.findAll('g.d3-bubble-node')).toHaveLength(3)

    await wrapper.setProps({ config: makeConfig('heatmap') })
    expect(wrapper.findAll('g.d3-heatmap-cell')).toHaveLength(12)

    await wrapper.setProps({ config: makeConfig('heatmap', []) })
    expect(wrapper.get('[data-testid="d3-chart-fallback"]').text()).toBe('No Data Available')
  })
})
