import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { DEFAULT_SLIDE_TEMPLATE_ID, type SlideTemplateId } from '~/utils/slideTemplates'

const STORAGE_KEY = 'datadeck:chartSelectionMap'
const GROUP_TYPE_STORAGE_KEY = 'datadeck:groupChartTypeMap'
const TEMPLATE_STORAGE_KEY = 'datadeck:slideTemplate'

function loadStoredValue<T>(key: string, fallback: T): T {
  if (typeof sessionStorage === 'undefined') return fallback
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function saveStoredValue<T>(key: string, value: T) {
  if (typeof sessionStorage === 'undefined') return
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage write errors
  }
}

function loadStoredMap<T>(key: string): Map<string, T> {
  const entries = loadStoredValue<unknown>(key, [])
  if (Array.isArray(entries)) {
    return new Map(entries as Array<[string, T]>)
  }
  return new Map()
}

function saveStoredMap<T>(key: string, map: Map<string, T>) {
  saveStoredValue(key, Array.from(map.entries()))
}

export const useSlideStore = defineStore('slide', () => {
  const chartSelectionMap = ref<Map<string, boolean>>(loadStoredMap<boolean>(STORAGE_KEY))
  const groupChartTypeMap = ref<Map<string, string>>(loadStoredMap<string>(GROUP_TYPE_STORAGE_KEY))
  const slideTemplate = ref<SlideTemplateId>(
    loadStoredValue<SlideTemplateId>(TEMPLATE_STORAGE_KEY, DEFAULT_SLIDE_TEMPLATE_ID)
  )

  function initializeChartMap(chartCount: number) {
    chartSelectionMap.value = new Map(
      Array.from({ length: chartCount }, (_, i) => [`chart-${i}`, true])
    )
    saveStoredMap(STORAGE_KEY, chartSelectionMap.value)
  }

  function toggleChart(chartId: string) {
    if (chartSelectionMap.value.has(chartId)) {
      const current = chartSelectionMap.value.get(chartId)
      chartSelectionMap.value.set(chartId, !current)
      saveStoredMap(STORAGE_KEY, chartSelectionMap.value)
    }
  }

  function setChartStatus(chartId: string, status: boolean) {
    chartSelectionMap.value.set(chartId, status)
    saveStoredMap(STORAGE_KEY, chartSelectionMap.value)
  }

  function setGroupChartType(groupId: string, chartType: string) {
    groupChartTypeMap.value.set(groupId, chartType)
    saveStoredMap(GROUP_TYPE_STORAGE_KEY, groupChartTypeMap.value)
  }

  function getGroupChartType(groupId: string, fallbackType: string): string {
    return groupChartTypeMap.value.get(groupId) ?? fallbackType
  }

  function setSlideTemplate(templateId: SlideTemplateId) {
    slideTemplate.value = templateId
    saveStoredValue(TEMPLATE_STORAGE_KEY, templateId)
  }

  const chartArray = computed(() => {
    return Array.from(chartSelectionMap.value.entries()).map(([id, selected]) => ({
      chartId: id,
      selected,
    }))
  })

  return {
    chartSelectionMap,
    groupChartTypeMap,
    slideTemplate,
    initializeChartMap,
    toggleChart,
    setChartStatus,
    setGroupChartType,
    getGroupChartType,
    setSlideTemplate,
    chartArray,
  }
})
