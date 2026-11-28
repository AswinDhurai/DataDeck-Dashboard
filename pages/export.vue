<template>
  <div class="vz:min-h-screen vz:flex vz:flex-col vz:max-w-5xl vz:mx-auto vz:px-6 vz:py-8">
    <div class="vz:text-regular vz:title-02 vz:text-center vz:mb-6">
      <div>EXPORT</div>
    </div>

    <div class="vz:flex vz:justify-between vz:items-center">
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

    <div
      class="vz:flex-1 vz:my-5 vz:p-6 vz:grid vz:grid-cols-1 vz:sm:grid-cols-2 vz:md:grid-cols-3 vz:lg:grid-cols-4
             vz:gap-6 vz:overflow-auto vz:border vz:border-gray-200 vz:rounded-sm vz:shadow-sm vz:bg-white"
    >
      <div
        v-if="mecbot.loading || mecbot.productNames.length === 0"
        class="vz:col-span-full vz:flex vz:items-center vz:justify-center vz:py-12"
      >
        <LoadingIndicator :status="LoadingStatus.Loading" />
      </div>

      <div
        v-for="(options, index) in chartConfigs"
        v-else
        :key="index"
        class="vz:flex vz:flex-col vz:items-center vz:gap-2"
      >
        <div class="vz:w-[180px] vz:h-[120px] vz:overflow-hidden vz:relative vz:rounded-md">
          <div class="vz:w-[900px] vz:h-[600px] vz:transform vz:scale-[0.2] vz:origin-top-left">
            <SlideCheckbox
              class="vz:w-full vz:h-full vz:rounded-sm"
              :chartId="`sales-chart-${index}`"
              :options="options"
              :checked="checkedStates[index]"
              @update:checked="(value) => updateCheckedState(index, value)"
              :disabled="isDisabled"
            />
          </div>
          <span
            class="vz:pointer-events-none vz:absolute vz:top-1.5 vz:right-1.5 vz:w-5 vz:h-5 vz:rounded-full
                   vz:flex vz:items-center vz:justify-center vz:text-xs vz:font-bold vz:shadow-sm"
            :class="checkedStates[index] ? 'vz:bg-brand-active vz:text-white' : 'vz:bg-gray-200 vz:text-gray-600'"
          >
            {{ checkedStates[index] ? '✓' : '' }}
          </span>
        </div>

        <div
          class="vz:text-regular vz:sub-headline vz:text-center vz:max-w-[180px] vz:line-clamp-2"
          :title="(options.title as any)?.text || `Chart ${index + 1}`"
        >
          {{ (options.title as any)?.text || `Chart ${index + 1}` }}
        </div>
      </div>
    </div>

    <div
      v-if="exportNotice"
      class="vz:mb-3 vz:px-4 vz:py-2 vz:rounded-sm vz:bg-blue-50 vz:border vz:border-blue-200 vz:text-blue-900 vz:label-01 vz:text-right"
    >
      {{ exportNotice }}
    </div>

    <div class="vz:flex vz:items-center vz:justify-end vz:gap-4 vz:pt-2 vz:pb-6">
      <Button buttonVariant="secondary" @click="onCancelBtn">Cancel</Button>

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
import { ref, computed, watch, onMounted, toRef } from 'vue'
import { useRouter } from 'vue-router'
import { useMecbotStore } from '~/composables/useMecbotClient'
import { useSlideStore } from '~/composables/useSlide'
import { useChartConfigs } from '~/composables/useChartConfigs'
import ExportOption from '~/components/ExportOption/index.vue'
import { ExportFormat } from '~/components/ExportOption/types'
import { selectedFormat, exportFormats } from '~/components/ExportOption/constants'
import SlideCheckbox from '~/components/SlideCheckbox/index.vue'
import LoadingIndicator from '~/components/LoadingIndicator/index.vue'
import { LoadingStatus } from '~/components/LoadingIndicator/types'

const slideStore = useSlideStore()
const router = useRouter()
const mecbot = useMecbotStore()

const { chartConfigs } = useChartConfigs(
  toRef(mecbot, 'productNames'),
  toRef(mecbot, 'productPrices'),
  { showChartTitle: true }
)

const isDisabled = ref(false)
const exportNotice = ref('')

const totalSlides = computed(() => chartConfigs.value.length)
const checkedStates = ref<boolean[]>(
  chartConfigs.value.map((_, index) => {
    const existing = slideStore.chartSelectionMap.get(`chart-${index}`)
    return existing !== undefined ? existing : true
  })
)

onMounted(async () => {
  await mecbot.fetchData()
})

const selectedSlides = computed(() => checkedStates.value.filter(Boolean).length)

const selected = computed({
  get: () => checkedStates.value.length > 0 && checkedStates.value.every(Boolean),
  set: (value: boolean) => {
    checkedStates.value = checkedStates.value.map(() => value)
  },
})

const isIndeterminate = computed(() => {
  const checkedCount = checkedStates.value.filter(Boolean).length
  return checkedCount > 0 && checkedCount < checkedStates.value.length
})

function updateCheckedState(index: number, value: boolean) {
  checkedStates.value[index] = value
}

watch(
  checkedStates,
  (newStates) => {
    newStates.forEach((checked, index) => {
      slideStore.setChartStatus(`chart-${index}`, checked)
    })
  },
  { deep: true, immediate: true }
)

function handleExport(format: string) {
  exportNotice.value = ''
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
  router.push('/slideshow?print-pdf&autoPrint=true')
}

function exportAsPPT() {
  exportNotice.value = 'PPT export is not configured in this build — please choose PDF export to save slides.'
}

function onCancelBtn() {
  router.push('/slideshow')
}
</script>
