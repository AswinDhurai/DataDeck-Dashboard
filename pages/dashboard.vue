<template>
  <NuxtLayout>
    <div class="vz:max-w-5xl vz:mx-auto vz:px-4 vz:py-8 vz:flex vz:flex-col vz:gap-8">
      <div
        v-if="mecbot.isUsingFallback"
        class="vz:bg-amber-50 vz:border vz:border-amber-200 vz:text-amber-900 vz:rounded-sm vz:px-4 vz:py-2 vz:label-01 vz:text-center"
      >
        Live API unavailable — displaying built-in sample retail dataset.
      </div>

      <LoadingIndicator v-if="mecbot.loading || mecbot.productNames.length === 0" :status="LoadingStatus.Loading" />

      <div
        v-for="(options, index) in chartConfigs"
        v-else
        :key="index"
        class="vz:flex vz:justify-center vz:items-center vz:bg-gray-100 vz:shadow-lg vz:p-6 vz:md:p-10 vz:rounded-small"
      >
        <div class="vz:h-[500px] vz:w-full vz:max-w-[900px] vz:bg-white vz:rounded-small vz:shadow-sm vz:p-2">
          <ChartComponent
            :chartId="`chart-${index}`"
            :options="options"
          />
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { onMounted, toRef } from 'vue'
import ChartComponent from '~/components/ChartComponent/index.vue'
import LoadingIndicator from '~/components/LoadingIndicator/index.vue'
import { LoadingStatus } from '~/components/LoadingIndicator/types'
import { useMecbotStore } from '~/composables/useMecbotClient'
import { useSlideStore } from '~/composables/useSlide'
import { useChartConfigs } from '~/composables/useChartConfigs'

const slideStore = useSlideStore()
const mecbot = useMecbotStore()

const { chartConfigs } = useChartConfigs(
  toRef(mecbot, 'productNames'),
  toRef(mecbot, 'productPrices'),
  { showChartTitle: true }
)

onMounted(async () => {
  await mecbot.fetchData()
  if (slideStore.chartSelectionMap.size === 0) {
    slideStore.initializeChartMap(chartConfigs.value.length)
  }
})
</script>
