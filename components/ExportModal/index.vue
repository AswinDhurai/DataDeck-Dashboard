<template>
  <ModalComponent
    :open="open"
    title="Export Presentation"
    subtitle="Choose a slide template, select slides, and download as PPTX or PDF."
    :hideDefaultActions="true"
    maxWidthClass="vz:max-w-4xl vz:max-h-[90vh] vz:overflow-hidden"
    @cancel="onClose"
  >
    <div class="vz:flex vz:flex-col vz:gap-4 vz:pr-1">
      <div class="vz:flex vz:justify-between vz:items-center">
        <CheckBox
          v-model:modelValue="selected"
          v-model:indeterminate="isIndeterminate"
          :disabled="isDataPending || isExporting"
          label="Select All -"
        />

        <DownloadProgress
          :label="isExporting ? 'Exporting Slides -' : 'Total Slides -'"
          :selectedSlides="selectedSlides"
          :totalSlides="totalSlides"
          :downloadedSlides="downloadedSlides"
          :isDownloadMode="isExporting"
        />
      </div>

      <!-- Template Selector -->
      <div class="vz:p-3 vz:border vz:border-gray-200 vz:rounded-sm vz:bg-white vz:shadow-xs">
        <div class="vz:flex vz:items-center vz:justify-between vz:mb-2">
          <span class="vz:sub-headline vz:text-regular">Slide Template</span>
          <span class="vz:label-02 vz:text-subdued">Applied to preview cards, slideshow, PPTX &amp; PDF</span>
        </div>
        <div class="vz:grid vz:grid-cols-2 vz:sm:grid-cols-5 vz:gap-2">
          <button
            v-for="tpl in SLIDE_TEMPLATES"
            :key="tpl.id"
            type="button"
            :aria-pressed="selectedTemplateId === tpl.id ? 'true' : 'false'"
            :disabled="isExporting"
            class="vz:flex vz:flex-col vz:gap-1 vz:p-2 vz:rounded-sm vz:border vz:text-left vz:cursor-pointer"
            :class="
              selectedTemplateId === tpl.id
                ? 'vz:border-brand-active vz:bg-blue-50/60 vz:ring-1 vz:ring-brand-active'
                : 'vz:border-gray-200 vz:bg-white vz:hover:border-gray-400'
            "
            @click="onTemplateSelect(tpl.id)"
          >
            <div
              class="vz:w-full vz:h-8 vz:rounded-xs vz:border vz:overflow-hidden vz:flex"
              :class="tpl.layout === 'sidebar' ? 'vz:flex-row' : 'vz:flex-col'"
              :style="{ backgroundColor: tpl.canvasBg, borderColor: tpl.cardBorder }"
            >
              <template v-if="tpl.layout === 'sidebar'">
                <div class="vz:w-1/4 vz:h-full vz:p-0.5" :style="{ backgroundColor: tpl.headerBg }">
                  <div class="vz:h-0.5 vz:w-2.5" :style="{ backgroundColor: tpl.accentColor }"></div>
                </div>
                <div class="vz:flex-1 vz:p-0.5">
                  <div class="vz:w-full vz:h-full vz:rounded-[2px] vz:border" :style="{ backgroundColor: tpl.cardBg, borderColor: tpl.cardBorder }"></div>
                </div>
              </template>
              <template v-else>
                <div v-if="tpl.layout === 'editorial' || tpl.id === 'midnight-dark'" class="vz:h-0.5 vz:w-full" :style="{ backgroundColor: tpl.accentColor }"></div>
                <div class="vz:h-2 vz:w-full" :style="{ backgroundColor: tpl.headerBg }"></div>
                <div class="vz:flex-1 vz:p-0.5">
                  <div class="vz:w-full vz:h-full vz:rounded-[2px] vz:border" :style="{ backgroundColor: tpl.cardBg, borderColor: tpl.cardBorder }"></div>
                </div>
              </template>
            </div>
            <span class="vz:label-02 vz:font-semibold vz:text-regular vz:truncate">{{ tpl.name }}</span>
          </button>
        </div>
      </div>

      <!-- Slide Preview Grid -->
      <div class="vz:p-4 vz:grid vz:grid-cols-1 vz:sm:grid-cols-2 vz:md:grid-cols-4 vz:gap-4 vz:border vz:border-gray-200 vz:rounded-sm vz:bg-white">
        <div
          v-for="(item, index) in activeGroupSlides"
          :key="item.group.id"
          class="vz:flex vz:flex-col vz:items-center vz:gap-2"
        >
          <div class="vz:w-[180px] vz:h-[120px] vz:overflow-hidden vz:relative vz:rounded-md">
            <div class="vz:w-[900px] vz:h-[600px] vz:transform vz:scale-[0.2] vz:origin-top-left">
              <SlideCheckbox
                class="vz:w-full vz:h-full vz:rounded-sm"
                :chartId="`modal-sales-chart-${index}`"
                :renderer="item.slide.renderer"
                :options="item.slide.options"
                :d3Config="item.slide.d3Config"
                :templateId="selectedTemplateId"
                :title="item.slide.title"
                :slideNumber="index + 1"
                :totalSlides="totalSlides"
                :checked="Boolean(checkedStates[index])"
                :disabled="isExporting"
                @update:checked="(value) => updateCheckedState(index, value)"
              />
            </div>
            <span
              class="vz:pointer-events-none vz:absolute vz:top-1.5 vz:right-1.5 vz:w-5 vz:h-5 vz:rounded-full vz:flex vz:items-center vz:justify-center vz:text-xs vz:font-bold vz:shadow-sm"
              :class="checkedStates[index] ? 'vz:bg-brand-active vz:text-white' : 'vz:bg-gray-200 vz:text-gray-600'"
            >
              {{ checkedStates[index] ? '✓' : '' }}
            </span>
          </div>
          <div class="vz:text-regular vz:label-01 vz:font-semibold vz:text-center vz:max-w-[180px] vz:line-clamp-2">
            {{ item.slide.title }}
          </div>
        </div>
      </div>

      <div
        v-if="exportNotice"
        class="vz:px-4 vz:py-2 vz:rounded-sm vz:border vz:label-01"
        :class="exportError ? 'vz:bg-red-50 vz:border-red-200 vz:text-red-900' : 'vz:bg-green-50 vz:border-green-200 vz:text-green-900'"
      >
        {{ exportNotice }}
      </div>
    </div>

    <template #actions>
      <div class="vz:flex vz:items-center vz:justify-end vz:gap-3 vz:pt-3 vz:border-t vz:border-gray-200">
        <Button buttonVariant="secondary" :disabled="isExporting" @click="onClose">Close</Button>
        <ExportOption
          v-model:selectExportType="selectedFormat"
          :exportOptions="exportFormats"
          :isDisabled="selectedSlides === 0 || isDataPending || isExporting"
          @update:selectExportType="handleExport"
        />
      </div>
    </template>
  </ModalComponent>
</template>

<script setup lang="ts">
import { ref, computed, watch, toRef } from 'vue'
import ModalComponent from '~/components/ModalComponent/index.vue'
import SlideCheckbox from '~/components/SlideCheckbox/index.vue'
import ExportOption from '~/components/ExportOption/index.vue'
import { ExportFormat } from '~/components/ExportOption/types'
import { selectedFormat, exportFormats } from '~/components/ExportOption/constants'
import { useProductStore } from '~/composables/useProductClient'
import { useSlideStore } from '~/composables/useSlide'
import { useChartConfigs } from '~/composables/useChartConfigs'
import { SLIDE_TEMPLATES, type SlideTemplateId } from '~/utils/slideTemplates'
import { exportSlidesToPdf, exportSlidesToPptx, type ExportSlideItem } from '~/composables/useDeckExport'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const slideStore = useSlideStore()
const productStore = useProductStore()

const { chartGroups, resolveGroupSlide } = useChartConfigs(
  toRef(productStore, 'productNames'),
  toRef(productStore, 'productPrices'),
  { showChartTitle: false },
  toRef(productStore, 'products')
)

const isExporting = ref(false)
const downloadedSlides = ref(0)
const exportNotice = ref('')
const exportError = ref(false)
const isDataPending = computed(() => productStore.loading || productStore.productNames.length === 0)
const selectedTemplateId = computed(() => slideStore.slideTemplate)

const activeGroupSlides = computed(() =>
  chartGroups.value.map((group) => {
    const activeType = slideStore.getGroupChartType(group.id, group.defaultType)
    return { group, activeType, slide: resolveGroupSlide(group, activeType) }
  })
)

const totalSlides = computed(() => activeGroupSlides.value.length)
const checkedStates = ref<boolean[]>([])

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      exportNotice.value = ''
      exportError.value = false
      checkedStates.value = chartGroups.value.map((_, index) => {
        const existing = slideStore.chartSelectionMap.get(`chart-${index}`)
        return existing !== undefined ? existing : true
      })
    }
  },
  { immediate: true }
)

const selectedSlides = computed(() => checkedStates.value.filter(Boolean).length)
const selected = computed({
  get: () => checkedStates.value.length > 0 && checkedStates.value.every(Boolean),
  set: (value: boolean) => {
    if (isDataPending.value || isExporting.value) return
    checkedStates.value = checkedStates.value.map(() => value)
  },
})
const isIndeterminate = computed(() => {
  const count = checkedStates.value.filter(Boolean).length
  return count > 0 && count < checkedStates.value.length
})

function updateCheckedState(index: number, value: boolean) {
  if (index < 0 || index >= checkedStates.value.length || isExporting.value) return
  checkedStates.value[index] = value
  slideStore.setChartStatus(`chart-${index}`, value)
}

function onTemplateSelect(templateId: SlideTemplateId) {
  if (!isExporting.value) slideStore.setSlideTemplate(templateId)
}

function getSelectedSlideItems(): ExportSlideItem[] {
  return activeGroupSlides.value
    .map(({ slide }, index) => ({
      selected: Boolean(checkedStates.value[index]),
      chartId: `modal-sales-chart-${index}`,
      title: slide.title,
      renderer: slide.renderer,
      options: slide.options,
      d3Config: slide.d3Config,
    }))
    .filter((item) => item.selected)
    .map(({ chartId, title, renderer, options, d3Config }) => ({
      chartId,
      title,
      renderer,
      options,
      d3Config,
    }))
}

async function handleExport(format: string) {
  if (isExporting.value || selectedSlides.value === 0 || isDataPending.value) return
  exportNotice.value = ''
  exportError.value = false
  downloadedSlides.value = 0
  const slides = getSelectedSlideItems()
  if (slides.length === 0) return

  isExporting.value = true
  try {
    if (format === ExportFormat.PDF) {
      await exportSlidesToPdf(slides, 'DataDeck-Slides.pdf', {
        templateId: selectedTemplateId.value,
        onProgress: (completed) => { downloadedSlides.value = completed },
      })
      exportNotice.value = `Downloaded DataDeck-Slides.pdf (${slides.length} slides).`
    } else if (format === ExportFormat.PPT) {
      await exportSlidesToPptx(slides, 'DataDeck-Slides.pptx', {
        templateId: selectedTemplateId.value,
        onProgress: (completed) => { downloadedSlides.value = completed },
      })
      exportNotice.value = `Downloaded DataDeck-Slides.pptx (${slides.length} slides).`
    }
  } catch (err) {
    exportError.value = true
    exportNotice.value = `Export failed: ${(err as Error).message}`
  } finally {
    isExporting.value = false
  }
}

function onClose() {
  if (!isExporting.value) emit('close')
}
</script>
