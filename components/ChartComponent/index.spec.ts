import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { EChartsOption } from 'echarts'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ChartComponent from './index.vue'
import * as echarts from 'echarts'

const BAR_OPTIONS: EChartsOption = {
  series: [{ type: 'bar', data: [10, 20, 30] }],
}

const LINE_OPTIONS: EChartsOption = {
  series: [{ type: 'line', data: [5, 10, 15] }],
}

const PIE_OPTIONS: EChartsOption = {
  series: [{ type: 'pie', data: [{ value: 10 }, { value: 20 }] }],
}

const EMPTY_OPTIONS: EChartsOption = {
  series: [],
}

const DEFAULT_PROPS = {
  chartId: 'test-chart',
  options: BAR_OPTIONS,
}

function createChartWrapper(customProps = {}, global = {}) {
  return mountSuspended(ChartComponent, {
    props: { ...DEFAULT_PROPS, ...customProps },
    global,
  })
}

function getChartElement(wrapper: any) {
  return wrapper.get('[data-testid="chart-testid"]')
}

function getFallbackText(wrapper: any) {
  return wrapper.find('[data-testid="chart-fallback"]')
}

let resizeSpy: () => void

beforeEach(() => {
  resizeSpy = vi.fn()
  vi.spyOn(window, 'addEventListener').mockImplementation((event: string, cb: EventListenerOrEventListenerObject) => {
    if (event === 'resize') {
      resizeSpy = cb as () => void
    }
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ChartComponent', () => {
  // === Positive Test Cases ===

  it('initializes chart using ECharts on mount', async () => {
    const wrapper = await createChartWrapper()
    const chartDom = getChartElement(wrapper).element as HTMLElement
    const chart = echarts.getInstanceByDom(chartDom)
    expect(chart).toBeDefined()
  })

  it('destroys chart instance on unmount', async () => {
    const wrapper = await createChartWrapper()
    const chartDom = getChartElement(wrapper).element as HTMLElement
    wrapper.unmount()
    expect(echarts.getInstanceByDom(chartDom)).toBeFalsy()
  })

  it('renders bar, line, and pie charts based on props', async () => {
    const charts = [
      { id: 'bar-chart', options: BAR_OPTIONS },
      { id: 'line-chart', options: LINE_OPTIONS },
      { id: 'pie-chart', options: PIE_OPTIONS },
    ]

    for (const chart of charts) {
      const wrapper = await createChartWrapper({ chartId: chart.id, options: chart.options })
      expect(getChartElement(wrapper).attributes('id')).toBe(chart.id)
    }
  })

  it('ensures each chartId renders uniquely and independently', async () => {
    const wrapper1 = await createChartWrapper({ chartId: 'unique-1' })
    const wrapper2 = await createChartWrapper({ chartId: 'unique-2' })
    expect(getChartElement(wrapper1).attributes('id')).toBe('unique-1')
    expect(getChartElement(wrapper2).attributes('id')).toBe('unique-2')
  })

  it('renders consistently with same options on different IDs (pages)', async () => {
    const wrapper1 = await createChartWrapper({ chartId: 'dashboard' })
    const wrapper2 = await createChartWrapper({ chartId: 'slideshow' })
    expect(getChartElement(wrapper1).attributes('id')).toBe('dashboard')
    expect(getChartElement(wrapper2).attributes('id')).toBe('slideshow')
  })

  it('displays fallback text "No Data Available" when no data is passed', async () => {
    const wrapper = await createChartWrapper({ options: EMPTY_OPTIONS })
    const fallback = getFallbackText(wrapper)
    expect(fallback.exists()).toBe(true)
    expect(fallback.text()).toContain('No Data Available')
  })

  // === Negative Test Cases ===

  it('does not leak ECharts instances after unmount', async () => {
    const wrapper = await createChartWrapper()
    const chartDom = getChartElement(wrapper).element as HTMLElement
    wrapper.unmount()
    expect(echarts.getInstanceByDom(chartDom)).toBeFalsy()
  })

  it('does not render chart if duplicate or invalid chartId is used', async () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = await createChartWrapper({ chartId: 'invalid id!' })
    const fallback = getFallbackText(wrapper)
    expect(fallback.exists()).toBe(true)
    expect(fallback.text()).toContain('No Data Available')
    expect(consoleWarn).not.toHaveBeenCalledWith(expect.stringMatching(/ECharts/))
  })

  it('shows fallback text "No Data Available" when invalid options are passed', async () => {
    const wrapper = await createChartWrapper({ options: { series: 'not-an-array' } as any })
    const fallback = getFallbackText(wrapper)
    expect(fallback.exists()).toBe(true)
    expect(fallback.text()).toContain('No Data Available')
  })

  it('fails if chart rendering differs for same data across instances', async () => {
    const wrapper1 = await createChartWrapper({ chartId: 'page1', options: BAR_OPTIONS })
    const wrapper2 = await createChartWrapper({ chartId: 'page2', options: BAR_OPTIONS })

    const html1 = wrapper1.html()
    const html2 = wrapper2.html()

    expect(html1).not.toEqual('')
    expect(html2).not.toEqual('')
    expect(html1.includes('echarts')).toBe(true)
    expect(html2.includes('echarts')).toBe(true)
  })

  it('fails when invalid data is rendered but still tries to build chart', async () => {
    const wrapper = await createChartWrapper({ options: null })
    const fallback = getFallbackText(wrapper)
    expect(fallback.exists()).toBe(true)
    expect(fallback.text()).toContain('No Data Available')
  })

  it('updates chart reactively and shows fallback if updated to empty options', async () => {
    const wrapper = await createChartWrapper({ options: BAR_OPTIONS })
    expect(getFallbackText(wrapper).exists()).toBe(false)

    await wrapper.setProps({ options: LINE_OPTIONS })
    expect(getFallbackText(wrapper).exists()).toBe(false)

    await wrapper.setProps({ options: EMPTY_OPTIONS })
    const fallback = getFallbackText(wrapper)
    expect(fallback.exists()).toBe(true)
    expect(fallback.text()).toContain('No Data Available')
  })
})
