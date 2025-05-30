<template>
  <NuxtLayout>
    <div>
      <div
        v-for="(options, index) in chartConfigs"
        :key="index"
        class="vz:flex vz:justify-center vz:content-center 
               vz:bg-gray-100 vz:shadow-lg vz:p-20 vz:my-20"
      >
        <div class="vz:h-[600px] vz:w-[900px] vz:bg-white vz:rounded-small">
          <ChartComponent class="vz:shadow-lg"
                  v-if="slideStore.chartSelectionMap.get(`chart-${index}`)"
            :chartId="`chart-${index}`"
            :options="options"
          />
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

      
<script setup lang="ts">

import { ref, computed, onMounted } from 'vue'
//Store from API

import { useMecbotStore } from '~/composables/useMecbotClient'
import { useSlideStore } from '~/composables/useSlide'

const slideStore = useSlideStore()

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

import ChartComponent from '~/components/ChartComponent/index.vue' // Adjust path as needed
import type { EChartsOption } from 'echarts'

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
    title: { text: 'Product Sales Price (Smooth Area Line)', left: 'center', padding: 20 },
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
]);

  onMounted(() => {
    slideStore.initializeChartMap(chartConfigs.value.length)
    console.log('chartSelectionMap entries:', Array.from(slideStore.chartSelectionMap.entries()))

  })

</script>

<style scoped>

</style>
