<template>

<!-- <PPT :revealConfig="{ slideNumber: 'true' }">
  <Slide>
    <h1>HEllo WOrld</h1>
  </Slide>
  <Slide>
    <h1>ZERO WORLD</h1>
  </Slide>
</PPT> -->

<!-- <div class="vz:h-[105px] vz:w-[120px]">
    <SlideCheckbox
      :chartId="'sales-chart'"
      :options="chartOptions"
      v-model:checked="isChecked"
      :disabled="isDisabled"
    />
</div> -->

<!-- <CheckBox
  v-model:modelValue="selected"
  v-model:indeterminate="isIndeterminate"
  :disabled="false"
  label="Select All -"
/>  -->

<!-- <DownloadProgress 
  label="Total Slides -" 
  :selectedSlides="4" 
  :totalSlides="10" 
  :downloadedSlides="4" 
  :isDownloadMode="false"
/> -->

<!-- <ModalComponent
  :title="'Are you sure you want to cancel?'"
  :subtitle="'Progress lost !!!'"
/> -->


<!-- <ExportOption
    v-model:selectExportType="selectedFormat"
    :exportOptions="exportFormats"
    :isDisabled = "false"
    @update:selectExportType="handleExport"
  /> -->

<!-- <div class="chartbox" style="height: 500px; width: 900px;">
  <ChartComponent 
      chartId="my-chart1"
      :options="chartOptions"
    />
</div> -->

<!-- <DownloadStatus
:status="DownloadStatusState.DOWNLOADING"
/> -->

<!-- <DownloadCard
  :title="'Slides Download'"
  :status="Status.Failed"
/> -->

</template>

<script setup lang="ts">

// // DownloadStatus

// import { DownloadStatusState } from '~/components/DownloadStatus/types'


// //DownloadCard

// import { Status } from '~/components/DownloadCard/types';


// //SlideCheckbox

// import SlideCheckbox from '~/components/SlideCheckbox/index.vue' // Adjust path as needed
// import type { EChartsOption } from 'echarts'
// // Reactive state
// const isChecked = ref(false)
// const isDisabled = ref(false)

// const chartOptions: EChartsOption = {
//   xAxis: {
//     type: 'category',
//     data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
//   },
//   yAxis: {
//     type: 'value',
//   },
//   series: [
//     {
//       type: 'bar',
//       data: [120, 200, 150, 80, 70],
//     },
//   ],
// }


// //CheckBox

// const selected = ref(false)
// const isIndeterminate = ref(false)


// ExportOption

import ExportOption from '~/components/ExportOption/index.vue' //  Correct path
import { ExportFormat } from '~/components/ExportOption/types' // adjust path as needed
import { selectedFormat } from '~/components/ExportOption/constants'
import { exportFormats } from '~/components/ExportOption/constants'
import { handleExport } from '~/components/ExportOption/utils'


// // ChartComponent

// import ChartComponent from '~/components/ChartComponent/index.vue'
// import type { EChartsOption } from 'echarts'

// // Define your chart options
// const chartOptions: EChartsOption = {
//   tooltip: {},
//   xAxis: {
//     type: 'category',
//     data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
//   },
//   legend: {
//   },
//   yAxis: {
//     type: 'value',
//   },
//   series: [
//     {
//       type: 'bar',
//       data: [120, 200, 150, 80, 70],
//     },
//   ],
// }

</script>

<style scoped>

</style>