import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useSlideStore = defineStore('slide', () => {
  const chartSelectionMap = ref<Map<string, boolean>>(new Map())

  function initializeChartMap(chartCount: number) {
    chartSelectionMap.value = new Map(
      Array.from({ length: chartCount }, (_, i) => [`chart-${i}`, true])
    )
  }

  function toggleChart(chartId: string) {
    if (chartSelectionMap.value.has(chartId)) {
      const current = chartSelectionMap.value.get(chartId)
      chartSelectionMap.value.set(chartId, !current)
    }
  }

  function setChartStatus(chartId: string, status: boolean) {
    chartSelectionMap.value.set(chartId, status)
  }

  const chartArray = computed(() => {
    return Array.from(chartSelectionMap.value.entries()).map(([id, selected]) => ({
      chartId: id,
      selected,
    }))
  })

  return {
    chartSelectionMap,
    initializeChartMap,
    toggleChart,
    setChartStatus,
    chartArray, // <-- expose the computed property
  }
})
