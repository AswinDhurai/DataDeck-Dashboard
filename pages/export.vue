<template>

  <div class="vz:flex vz:flex-col vz:h-screen vz:px-[20%]">
  
    <div class="vz:text-regular vz:title-02 vz:text-center">
      <div>EXPORT</div>
    </div>
  
    <div class="vz:flex vz:justify-between">
      <CheckBox
        v-model:modelValue="selected"
        v-model:indeterminate="isIndeterminate"
        :disabled="false"
        label="Select All -"
      />
  
      <DownloadProgress 
        label="Total Slides -" 
        :selectedSlides="selectedSlides" 
        :totalSlides="totalSlides" 
        :isDownloadMode="false"
      />
    </div>
    
    <div class="vz:flex-1 vz:my-5 vz:p-3 vz:grid vz:grid-cols-5 vz:gap-2 
    vz:overflow-auto vz:border-1 vz:border-gray-200 vz:rounded-sm vz:shadow-sm">

      <div v-for="(options, index) in chartConfigs"
        :key="index" >
        <div class="vz:flex vz:flex-col vz:justify-center vz:items-center">
          <div class="vz:w-[135px] vz:h-[90px] vz:overflow-hidden">
            <SlideCheckbox class="vz:w-[900px] vz:h-[600px] vz:rounded-sm 
            vz:transform vz:scale-[0.15] vz:origin-top-left"
              :chartId="`sales-chart-${index}`"
              :options="options"
              :checked="checkedStates[index]"
              @update:checked="value => updateCheckedState(index, value)"
              :disabled="isDisabled"
            />
          </div>

          <div class="vz:relative">
            <!-- Title -->
            <div
              class="vz:text-regular vz:sub-headline vz:text-center vz:truncate vz:max-w-[135px] 
              vz:overflow-hidden vz:whitespace-nowrap vz:text-ellipsis vz:hover:overflow-visible 
              vz:hover:whitespace-normal vz:hover:bg-black vz:hover:text-white vz:hover:rounded-sm
              vz:hover:p-1 vz:hover:absolute vz:hover:w-[135px] vz:hover:-top-7 vz:hover:-left-17 vz:hover:z-10"
              ref="setTitleRef"
              :data-index="index"
            >
              {{ options.title?.text || `Chart ${index + 1}` }}
            </div>
          </div>

        </div>
      </div>
    </div>
  
    <div class="vz:flex vz:flex-col vz:items-end vz:mb-20">
      <Button class="vz:relative vz:right-[100px]"
      buttonVariant="'secondary'"
      @click="onCancelBtn">Cancel</Button>
    
      <ExportOption
        v-model:selectExportType="selectedFormat"
        :exportOptions="exportFormats"
        :isDisabled="selectedSlides === 0"
        @update:selectExportType="handleExport"
      />
    </div>
  
  </div>
  
</template>
  
<script lang="ts" setup>
  
  import { ref, computed, onMounted, watch } from 'vue'
  import { useMecbotStore } from '~/composables/useMecbotClient'
  import ExportOption from '~/components/ExportOption/index.vue' //  Correct path
  import { ExportFormat } from '~/components/ExportOption/types' // adjust path as needed
  import { selectedFormat } from '~/components/ExportOption/constants'
  import { exportFormats } from '~/components/ExportOption/constants'
  import type { EChartsOption } from 'echarts'
  import SlideCheckbox from '~/components/SlideCheckbox/index.vue' // Adjust path as needed
  import { useRouter } from 'vue-router'
  import { useSlideStore } from '~/composables/useSlide'

  const slideStore = useSlideStore()

  // Export Options Functions

  function handleExport(format: string) {
    switch (format) {
      case ExportFormat.PDF:
        exportAsPDF()
        break
      case ExportFormat.PPT:
        exportAsPPT()
        break
      default:
        console.warn(`Unsupported export format: ${format}`)
    }
  }

  function exportAsPDF() {
    router.push('/slideshow/?print-pdf&autoPrint=true')
  }

  function exportAsPPT() {
    console.log('Exporting as PPT...')
 
  }

  onMounted(() => {
  const urlParams = new URLSearchParams(window.location.search)
  const shouldAutoPrint = urlParams.get('autoPrint') === 'true'

    if (shouldAutoPrint) {
      // Wait a moment to ensure content is fully loaded (Reveal.js, charts, etc.)
      setTimeout(() => {
        window.print()
      }, 2000)
    }
  })

  // v-model for the "Select All" checkbox
  const selected = computed({
    get: () => checkedStates.value.every(checked => checked),
    set: (value: boolean) => {
      checkedStates.value = checkedStates.value.map(() => value)
    }
  })
  
  // Set indeterminate when some (but not all) are checked
  const isIndeterminate = computed(() => {
    const checkedCount = checkedStates.value.filter(Boolean).length
    return checkedCount > 0 && checkedCount < checkedStates.value.length
  })
  
  // Toggle a specific checkbox (from child component)
  function updateCheckedState(index: number, value: boolean) {
    checkedStates.value[index] = value
  }

  const router = useRouter()
  // function onCancelBtn() {
  //   router.push('/slideshow') 
  // }
  
  function onCancelBtn() {
    window.location.href='/slideshow'
  }
  // Reactive state
  const isChecked = ref(false)
  const isDisabled = ref(false)

  // Mecbot Store Data
  const mecbot = useMecbotStore()
  await mecbot.fetchData()

  //Pie Chart Data
  
  const rawData = mecbot.productNames.map((name, index) => ({
    product: name,
    price: mecbot.productPrices[index],
  }))
  
  
  const aggregatedPieData = rawData.reduce((acc, item) => {
  const existing = acc.find(entry => entry.name === item.product)
  
  if (existing) {
    existing.value += item.price
  } else {
    acc.push({ name: item.product, value: item.price })
  }
  
    return acc
  }, [] as { name: string; value: number }[])
  
  //ChartComponent
  
  const chartConfigs = ref<EChartsOption[]>([
        {
      title: { text: 'Product Sales Price (Pie)', left: 'center', padding: 20 },
      tooltip: { trigger: 'item' },
      legend: { orient: 'horizontal', top: 'bottom',padding: 20 },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data: aggregatedPieData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    },
    {
      title: { text: 'Product Sales Price (Bar)', left: 'center', padding: 20 },
      tooltip: { trigger: 'item' },
      xAxis: {
        type: 'category', name: 'Product Name', nameLocation: 'middle',  
        nameGap: 40, data: mecbot.productNames
      },
      yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
        nameTextStyle: {  padding: 30  }
        },
      series: [{ type: 'bar', data: mecbot.productPrices }]
    },
    {
      title: { text: 'Product Sales Price (Line)', left: 'center', padding: 20 },
      tooltip: { trigger: 'item' },
      xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
      nameGap: 40, data: mecbot.productNames },
      yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
        nameTextStyle: {  padding: 30  }
        },
      series: [
        {
          type: 'line',
          data: mecbot.productPrices,
          lineStyle: { color: '#5470C6' },
        }
      ]
    },
  
    {
      title: { text: 'Product Sales Price ', left: 'center', padding: 20 },
      tooltip: { trigger: 'item' },
      xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
      nameGap: 40, data: mecbot.productNames },
      yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
        nameTextStyle: {  padding: 30  }
        },
      series: [
        {
          type: 'line',
          data: mecbot.productPrices,
          smooth: true,
          areaStyle: { color: 'rgba(84, 112, 198, 0.2)' }
        }
      ]
    },
    // {
    //   title: { text: 'Product Sales Price (Pie)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   legend: { orient: 'horizontal', top: 'bottom',padding: 20 },
    //   series: [
    //     {
    //       type: 'pie',
    //       radius: '50%',
    //       data: aggregatedPieData,
    //       emphasis: {
    //         itemStyle: {
    //           shadowBlur: 10,
    //           shadowOffsetX: 0,
    //           shadowColor: 'rgba(0, 0, 0, 0.5)'
    //         }
    //       }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Bar)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: {
    //     type: 'category', name: 'Product Name', nameLocation: 'middle',  
    //     nameGap: 40, data: mecbot.productNames
    //   },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [{ type: 'bar', data: mecbot.productPrices }]
    // },
    // {
    //   title: { text: 'Product Sales Price (Line)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       lineStyle: { color: '#5470C6' },
    //     }
    //   ]
    // },
  
    // {
    //   title: { text: 'Product Sales Price ', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       smooth: true,
    //       areaStyle: { color: 'rgba(84, 112, 198, 0.2)' }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Pie)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   legend: { orient: 'horizontal', top: 'bottom',padding: 20 },
    //   series: [
    //     {
    //       type: 'pie',
    //       radius: '50%',
    //       data: aggregatedPieData,
    //       emphasis: {
    //         itemStyle: {
    //           shadowBlur: 10,
    //           shadowOffsetX: 0,
    //           shadowColor: 'rgba(0, 0, 0, 0.5)'
    //         }
    //       }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Bar)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: {
    //     type: 'category', name: 'Product Name', nameLocation: 'middle',  
    //     nameGap: 40, data: mecbot.productNames
    //   },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [{ type: 'bar', data: mecbot.productPrices }]
    // },
    // {
    //   title: { text: 'Product Sales Price (Line)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       lineStyle: { color: '#5470C6' },
    //     }
    //   ]
    // },
  
    // {
    //   title: { text: 'Product Sales Price ', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       smooth: true,
    //       areaStyle: { color: 'rgba(84, 112, 198, 0.2)' }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Pie)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   legend: { orient: 'horizontal', top: 'bottom',padding: 20 },
    //   series: [
    //     {
    //       type: 'pie',
    //       radius: '50%',
    //       data: aggregatedPieData,
    //       emphasis: {
    //         itemStyle: {
    //           shadowBlur: 10,
    //           shadowOffsetX: 0,
    //           shadowColor: 'rgba(0, 0, 0, 0.5)'
    //         }
    //       }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Bar)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: {
    //     type: 'category', name: 'Product Name', nameLocation: 'middle',  
    //     nameGap: 40, data: mecbot.productNames
    //   },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [{ type: 'bar', data: mecbot.productPrices }]
    // },
    // {
    //   title: { text: 'Product Sales Price (Line)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       lineStyle: { color: '#5470C6' },
    //     }
    //   ]
    // },
  
    // {
    //   title: { text: 'Product Sales Price ', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       smooth: true,
    //       areaStyle: { color: 'rgba(84, 112, 198, 0.2)' }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Pie)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   legend: { orient: 'horizontal', top: 'bottom',padding: 20 },
    //   series: [
    //     {
    //       type: 'pie',
    //       radius: '50%',
    //       data: aggregatedPieData,
    //       emphasis: {
    //         itemStyle: {
    //           shadowBlur: 10,
    //           shadowOffsetX: 0,
    //           shadowColor: 'rgba(0, 0, 0, 0.5)'
    //         }
    //       }
    //     }
    //   ]
    // },
    // {
    //   title: { text: 'Product Sales Price (Bar)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: {
    //     type: 'category', name: 'Product Name', nameLocation: 'middle',  
    //     nameGap: 40, data: mecbot.productNames
    //   },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [{ type: 'bar', data: mecbot.productPrices }]
    // },
    // {
    //   title: { text: 'Product Sales Price (Line)', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       lineStyle: { color: '#5470C6' },
    //     }
    //   ]
    // },
  
    // {
    //   title: { text: 'Product Sales Price ', left: 'center', padding: 20 },
    //   tooltip: { trigger: 'item' },
    //   xAxis: { type: 'category',name: 'Product Name', nameLocation: 'middle',  
    //   nameGap: 40, data: mecbot.productNames },
    //   yAxis: { type: 'value', name: 'Sales price', nameLocation: 'middle', 
    //     nameTextStyle: {  padding: 30  }
    //     },
    //   series: [
    //     {
    //       type: 'line',
    //       data: mecbot.productPrices,
    //       smooth: true,
    //       areaStyle: { color: 'rgba(84, 112, 198, 0.2)' }
    //     }
    //   ]
    // },
  ]);
  
  const totalSlides = chartConfigs.value.length
  // Track which checkboxes are checked
  const checkedStates = ref<boolean[]>(Array(totalSlides).fill(true))
  const selectedSlides = computed(() => checkedStates.value.filter(Boolean).length)

  watch(checkedStates, (newStates) => {
    newStates.forEach((checked, index) => {
      const chartId = `chart-${index}`
      slideStore.setChartStatus(chartId, checked)
    })
  }, { deep: true, immediate: true })

  watch(
    () => slideStore.chartArray,
    (newArray) => {
      console.log('Chart Array updated:', newArray)
    },
    { deep: true }
  )

</script>

<style>

</style>
