<template src="./index.html"></template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { D3ComponentProps, D3TooltipPayload } from './types'
import { hasValidD3Data, isValidD3ChartId, renderD3Chart } from './renderers'
import { CHART_TOOLTIP_STYLE } from '~/utils/chartTheme'

const props = defineProps<D3ComponentProps>()

const svgElement = ref<SVGSVGElement | null>(null)
const fallbackMessage = ref('')
const tooltip = ref<D3TooltipPayload | null>(null)
const tooltipStyle = CHART_TOOLTIP_STYLE

const hasData = computed(() => hasValidD3Data(props.config))

function drawChart() {
  tooltip.value = null

  if (!svgElement.value || !props.config || !hasData.value || !isValidD3ChartId(props.chartId)) {
    if (svgElement.value) {
      svgElement.value.innerHTML = ''
    }
    fallbackMessage.value = 'No Data Available'
    return
  }

  fallbackMessage.value = ''
  renderD3Chart(svgElement.value, props.config, (payload) => {
    tooltip.value = payload
  })
}

onMounted(drawChart)
watch(() => props.config, drawChart, { deep: true })
watch(() => props.chartId, drawChart)
</script>

<style scoped></style>
