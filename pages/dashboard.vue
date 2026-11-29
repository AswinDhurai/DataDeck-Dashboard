<template>
  <NuxtLayout>
    <div class="vz:max-w-6xl vz:mx-auto vz:px-6 vz:py-8 vz:flex vz:flex-col vz:gap-6">
      <div
        v-if="productStore.isUsingFallback"
        class="vz:bg-amber-50 vz:border vz:border-amber-200 vz:text-amber-900 vz:rounded-sm vz:px-4 vz:py-2 vz:label-01 vz:text-center"
      >
        Live API unavailable — displaying built-in sample retail dataset.
      </div>

      <!-- Quick summary & 1-click preset bar -->
      <div
        v-if="!productStore.loading && productStore.productNames.length > 0"
        class="vz:flex vz:flex-wrap vz:items-center vz:justify-between vz:gap-3 vz:bg-white vz:border vz:border-gray-200 vz:rounded-small vz:px-4 vz:py-3 vz:shadow-sm"
      >
        <div class="vz:text-regular">
          <span class="vz:headline">Grouped by Data Structure</span>
          <span class="vz:label-01 vz:text-subdued vz:ml-2">
            {{ chartGroups.length }} groups • 17 chart types (4 ECharts + 13 D3.js)
          </span>
        </div>
        <div class="vz:flex vz:items-center vz:gap-2">
          <button
            type="button"
            data-testid="preset-d3-btn"
            class="vz:px-3 vz:py-1.5 vz:rounded-sm vz:label-01 vz:font-semibold vz:border vz:border-indigo-600 vz:text-indigo-700 vz:hover:bg-indigo-50 vz:cursor-pointer"
            @click="applyD3ShowcasePreset"
          >
            Explore New D3 Charts
          </button>
          <SelectField
            ariaLabel="Dataset Source"
            testId="dataset-endpoint-select"
            :modelValue="productStore.activeEndpoint"
            :options="DUMMYJSON_ENDPOINTS.map((ed) => ({ value: ed.id, label: `Dataset: ${ed.label}` }))"
            :disabled="productStore.isUsingFallback"
            @update:modelValue="(val) => productStore.setEndpoint(val as DummyJsonEndpoint)"
          />
          <button
            type="button"
            data-testid="preset-default-btn"
            class="vz:px-3 vz:py-1.5 vz:rounded-sm vz:label-01 vz:border vz:border-gray-300 vz:text-gray-700 vz:hover:bg-gray-100 vz:cursor-pointer"
            @click="applyDefaultPreset"
          >
            Reset Defaults
          </button>
       
        </div>
      </div>

      <div
        v-if="productStore.loading || productStore.productNames.length === 0"
        class="vz:flex vz:items-center vz:justify-center vz:min-h-[60vh] vz:w-full"
      >
        <LoadingIndicator :status="LoadingStatus.Loading" />
      </div>

      <section
        v-for="(group, index) in chartGroups"
        v-else
        :key="group.id"
        :data-testid="`chart-group-${group.id}`"
        class="vz:bg-white vz:border vz:border-slate-200 vz:shadow-xs vz:p-5 vz:md:p-6 vz:rounded-xl vz:flex vz:flex-col vz:gap-4"
      >
        <!-- Group Header & 1-Click Chart Type Switcher -->
        <div class="vz:flex vz:flex-col vz:md:flex-row vz:md:items-center vz:md:justify-between vz:gap-3">
          <div>
            <div class="vz:flex vz:items-center vz:gap-2 vz:flex-wrap">
              <h2 class="vz:headline vz:text-regular">{{ group.title }}</h2>
              <span class="vz:px-2 vz:py-0.5 vz:rounded-sm vz:bg-indigo-50 vz:text-indigo-700 vz:border vz:border-indigo-200 vz:label-02 vz:font-semibold">
                {{ group.dataStructure }}
              </span>
            </div>
            <p class="vz:label-01 vz:text-subdued vz:mt-0.5">{{ group.description }}</p>
          </div>

          <div
            class="vz:flex vz:flex-wrap vz:items-center vz:gap-1.5"
            role="group"
            :aria-label="`Chart type switcher for ${group.title}`"
          >
            <button
              v-for="choice in group.choices"
              :key="choice.type"
              type="button"
              :data-testid="`switch-${group.id}-${choice.type}`"
              :aria-pressed="getActiveType(group) === choice.type ? 'true' : 'false'"
              class="vz:px-2.5 vz:py-1 vz:rounded-sm vz:label-02 vz:font-semibold vz:border vz:cursor-pointer vz:flex vz:items-center vz:gap-1"
              :class="
                getActiveType(group) === choice.type
                  ? 'vz:bg-brand-active vz:text-white vz:border-brand-active vz:shadow-sm'
                  : 'vz:bg-white vz:text-regular vz:border-gray-300 vz:hover:border-brand-hover'
              "
              @click="slideStore.setGroupChartType(group.id, choice.type)"
            >
              <span>{{ choice.label }}</span>
              <span
                class="vz:text-[10px] vz:px-1 vz:rounded"
                :class="
                  getActiveType(group) === choice.type
                    ? 'vz:bg-white/20 vz:text-white'
                    : choice.library === 'd3'
                      ? 'vz:bg-indigo-50 vz:text-indigo-700'
                      : 'vz:bg-gray-100 vz:text-gray-600'
                "
              >
                {{ choice.library === 'd3' ? 'D3' : 'EC' }}
              </span>
            </button>
          </div>
        </div>

        <!-- Active Chart Visualization -->
        <div class="vz:h-[500px] vz:w-full vz:bg-white vz:border vz:border-slate-100 vz:rounded-lg vz:p-2">
          <DeckChart
            :chartId="`chart-${index}`"
            :renderer="getActiveSlide(group).renderer"
            :options="getActiveSlide(group).options"
            :d3Config="getActiveSlide(group).d3Config"
          />
        </div>
      </section>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { onMounted, toRef } from 'vue'
import DeckChart from '~/components/DeckChart/index.vue'
import SelectField from '~/components/SelectField/index.vue'
import LoadingIndicator from '~/components/LoadingIndicator/index.vue'
import { LoadingStatus } from '~/components/LoadingIndicator/types'
import { useProductStore, DUMMYJSON_ENDPOINTS, type DummyJsonEndpoint } from '~/composables/useProductClient'
import { useSlideStore } from '~/composables/useSlide'
import { useChartConfigs, type ChartDataGroup } from '~/composables/useChartConfigs'

const slideStore = useSlideStore()
const productStore = useProductStore()

const { chartGroups, resolveGroupSlide } = useChartConfigs(
  toRef(productStore, 'productNames'),
  toRef(productStore, 'productPrices'),
  { showChartTitle: true },
  toRef(productStore, 'products')
)

function getActiveType(group: ChartDataGroup): string {
  return slideStore.getGroupChartType(group.id, group.defaultType)
}

function getActiveSlide(group: ChartDataGroup) {
  return resolveGroupSlide(group, getActiveType(group))
}

function applyD3ShowcasePreset() {
  chartGroups.value.forEach((group) => {
    slideStore.setGroupChartType(group.id, group.d3PresetType)
  })
}

function applyDefaultPreset() {
  chartGroups.value.forEach((group) => {
    slideStore.setGroupChartType(group.id, group.defaultType)
  })
}

onMounted(async () => {
  await productStore.fetchData()
  if (slideStore.chartSelectionMap.size !== chartGroups.value.length) {
    slideStore.initializeChartMap(chartGroups.value.length)
  }
})
</script>
