<template>
  <div class="vz:w-full vz:h-full">
    <D3ChartComponent
      v-if="renderer === 'd3'"
      :key="`d3-${chartId}`"
      :chartId="chartId"
      :config="d3Config"
    />
    <ChartComponent
      v-else
      :key="`ec-${chartId}`"
      :chartId="chartId"
      :options="options"
    />
  </div>
</template>

<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { D3ChartConfig } from '~/components/D3ChartComponent/types'
import ChartComponent from '~/components/ChartComponent/index.vue'
import D3ChartComponent from '~/components/D3ChartComponent/index.vue'

withDefaults(
  defineProps<{
    chartId: string
    renderer?: 'echarts' | 'd3'
    options?: EChartsOption | null
    d3Config?: D3ChartConfig | null
  }>(),
  {
    renderer: 'echarts',
    options: null,
    d3Config: null,
  }
)
</script>
