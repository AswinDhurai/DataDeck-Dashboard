import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import axios from 'axios'
import { nextTick } from 'vue'
import DashboardPage from './dashboard.vue'
import { useProductStore } from '~/composables/useProductClient'
import { useSlideStore } from '~/composables/useSlide'

describe('Dashboard Page (/dashboard)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    if (typeof sessionStorage !== 'undefined') sessionStorage.clear()
    const slideStore = useSlideStore()
    slideStore.initializeChartMap(4)
    slideStore.groupChartTypeMap.clear()

    vi.spyOn(axios, 'get').mockResolvedValue({
      data: {
        products: [
          { title: 'Jacket', price: 90, category: 'Outerwear', rating: 4.8, stock: 30, discountPercentage: 10 },
          { title: 'Tee', price: 25, category: 'Tops', rating: 4.3, stock: 80, discountPercentage: 5 },
          { title: 'Sneakers', price: 115, category: 'Footwear', rating: 4.9, stock: 42, discountPercentage: 15 },
        ],
      },
    })
  })

  async function mountDashboard() {
    const wrapper = await mountSuspended(DashboardPage)
    const productStore = useProductStore()
    await productStore.fetchData()
    await nextTick()
    return wrapper
  }

  it('renders 4 data-structure chart groups and switches chart types in 1 click', async () => {
    const wrapper = await mountDashboard()

    expect(wrapper.find('[data-testid="chart-group-group-categorical"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chart-group-group-ranking"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chart-group-group-sequential"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="chart-group-group-multivariate"]').exists()).toBe(true)

    // Switch Group 1 from ECharts Pie -> D3 Sunburst in 1 click
    await wrapper.get('[data-testid="switch-group-categorical-sunburst"]').trigger('click')
    expect(wrapper.findAll('path.d3-sunburst-arc').length).toBeGreaterThan(0)

    // Switch Group 4 from D3 Bubble -> D3 Heatmap in 1 click
    await wrapper.get('[data-testid="switch-group-multivariate-heatmap"]').trigger('click')
    expect(wrapper.findAll('g.d3-heatmap-cell')).toHaveLength(12)
  })

  it('applies D3 showcase preset and resets back to defaults in 1 click', async () => {
    const wrapper = await mountDashboard()
    const slideStore = useSlideStore()

    await wrapper.get('[data-testid="preset-d3-btn"]').trigger('click')
    expect(slideStore.getGroupChartType('group-categorical', 'pie')).toBe('sunburst')
    expect(slideStore.getGroupChartType('group-ranking', 'bar')).toBe('lollipop')
    expect(slideStore.getGroupChartType('group-sequential', 'line')).toBe('waterfall')
    expect(slideStore.getGroupChartType('group-multivariate', 'bubble')).toBe('heatmap')

    await wrapper.get('[data-testid="preset-default-btn"]').trigger('click')
    expect(slideStore.getGroupChartType('group-categorical', 'pie')).toBe('pie')
    expect(slideStore.getGroupChartType('group-ranking', 'bar')).toBe('bar')
  })
})
