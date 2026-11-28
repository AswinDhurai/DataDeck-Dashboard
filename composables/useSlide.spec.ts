import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSlideStore } from './useSlide'

describe('useSlideStore', () => {
  beforeEach(() => {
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
})
