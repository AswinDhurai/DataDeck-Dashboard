import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSlideStore } from './useSlide'

describe('useSlideStore', () => {
  beforeEach(() => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear()
    }
    setActivePinia(createPinia())
  })

  it('initializes chartSelectionMap with all charts selected', () => {
    const store = useSlideStore()
    store.initializeChartMap(4)

    expect(store.chartSelectionMap.size).toBe(4)
    expect(store.chartArray).toEqual([
      { chartId: 'chart-0', selected: true },
      { chartId: 'chart-1', selected: true },
      { chartId: 'chart-2', selected: true },
      { chartId: 'chart-3', selected: true },
    ])
  })

  it('toggles an existing chart selection state', () => {
    const store = useSlideStore()
    store.initializeChartMap(2)

    store.toggleChart('chart-0')
    expect(store.chartSelectionMap.get('chart-0')).toBe(false)

    store.toggleChart('chart-0')
    expect(store.chartSelectionMap.get('chart-0')).toBe(true)
  })

  it('ignores toggle for unknown chartId and updates via setChartStatus', () => {
    const store = useSlideStore()
    store.initializeChartMap(1)

    store.toggleChart('chart-missing')
    expect(store.chartSelectionMap.has('chart-missing')).toBe(false)

    store.setChartStatus('chart-0', false)
    expect(store.chartSelectionMap.get('chart-0')).toBe(false)
  })

  it('persists selection state across store re-creation via sessionStorage', () => {
    const store1 = useSlideStore()
    store1.initializeChartMap(3)
    store1.setChartStatus('chart-1', false)

    setActivePinia(createPinia())
    const store2 = useSlideStore()
    expect(store2.chartSelectionMap.get('chart-0')).toBe(true)
    expect(store2.chartSelectionMap.get('chart-1')).toBe(false)
    expect(store2.chartSelectionMap.get('chart-2')).toBe(true)
  })

  it('stores and persists group chart type preferences', () => {
    const store1 = useSlideStore()
    expect(store1.getGroupChartType('group-categorical', 'pie')).toBe('pie')

    store1.setGroupChartType('group-categorical', 'sunburst')
    expect(store1.getGroupChartType('group-categorical', 'pie')).toBe('sunburst')

    setActivePinia(createPinia())
    const store2 = useSlideStore()
    expect(store2.getGroupChartType('group-categorical', 'pie')).toBe('sunburst')
  })

  it('stores and persists slideTemplate preference across store re-creation', () => {
    const store1 = useSlideStore()
    expect(store1.slideTemplate).toBe('executive-slate')

    store1.setSlideTemplate('split-sidebar')
    expect(store1.slideTemplate).toBe('split-sidebar')

    setActivePinia(createPinia())
    const store2 = useSlideStore()
    expect(store2.slideTemplate).toBe('split-sidebar')
  })
})
