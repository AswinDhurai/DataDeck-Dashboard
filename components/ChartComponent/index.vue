<template src="./index.html"></template>

<script setup lang="ts">

//import
import * as echarts from 'echarts'

//import type
import type { Props } from './types'

//import
import { hasValidData } from './utils'

//Props
const props = defineProps<Props>()

//ref
const chartContainer = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
const fallbackMessage = ref<string>('')

//computed
const hasData = computed(() => hasValidData(props.options))

//const
const isValidChartId = (id: string) => /^[a-zA-Z0-9_-]+$/.test(id)

const initChart = () => {
  try {
    if (
      !chartContainer.value ||
      !props.options ||
      !hasData.value ||
      !isValidChartId(props.chartId)
    ) {
      fallbackMessage.value = 'No Data Available'
      return
      // throw new Error('No Data Available')
    }

    if (chartInstance) {
      chartInstance.dispose()
      chartInstance = null
    }

    fallbackMessage.value = ''
    chartInstance = echarts.init(chartContainer.value)
    chartInstance.setOption(props.options)
    window.addEventListener('resize', resizeChart)
  } catch (e) {
    console.log(e)
    // throw error (e)
  }
}

const resizeChart = () => {
  chartInstance?.resize()
}

const destroyChart = () => {
  chartInstance?.dispose()
  chartInstance = null
  window.removeEventListener('resize', resizeChart)
}

let resizeObserver: ResizeObserver | null = null

//Lifecycle hooks
onMounted(() => {
  initChart()
  if (typeof ResizeObserver !== 'undefined' && chartContainer.value) {
    resizeObserver = new ResizeObserver(() => resizeChart())
    resizeObserver.observe(chartContainer.value)
  }
})
onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  destroyChart()
})

//watch
watch(() => props.options, (newOptions) => {
  if (chartInstance && newOptions && hasValidData(newOptions)) {
    chartInstance.setOption(newOptions, true)
  } else {
    destroyChart()
    initChart()
  }
})

</script>

<style></style>