<template>
  <div class="reveal-container vz:relative vz:w-screen vz:h-screen">
    <!-- Auto-play timing progress bar -->
    <div
      v-if="isAutoPlaying"
      :key="autoPlayTick"
      data-testid="slideshow-autoplay-progress"
      class="vz:fixed vz:top-0 vz:left-0 vz:h-1 vz:bg-indigo-500 vz:z-40 slideshow-progress-bar"
    ></div>
    <!-- Menubar -->
    <div v-if="!hideMenubar" class="vz:fixed vz:top-3 vz:right-3 vz:z-30 vz:flex vz:items-start vz:gap-2">
      <div
        v-if="isMenuOpen"
        id="menubar"
        class="vz:flex vz:items-center vz:gap-2 vz:rounded-lg vz:border vz:border-gray-200
               vz:bg-white/95 vz:backdrop-blur-sm vz:shadow-lg vz:px-2 vz:py-1"
      >
        <button
          type="button"
          data-testid="slideshow-back-btn"
          aria-label="Back to Dashboard"
          title="Back to Dashboard"
          class="vz:px-2.5 vz:py-1 vz:rounded-sm vz:text-xs vz:font-semibold vz:border vz:border-gray-300 vz:bg-white vz:text-regular vz:hover:bg-gray-100 vz:cursor-pointer vz:inline-flex vz:items-center vz:gap-1.5"
          @click="goToDashboard"
        >
          <svg
            class="vz:w-3.5 vz:h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>Back</span>
        </button>
        
        <button
          type="button"
          data-testid="slideshow-play-toggle"
          :aria-label="isAutoPlaying ? 'Pause Slideshow' : 'Play Slideshow'"
          :title="isAutoPlaying ? 'Pause Slideshow' : 'Play Slideshow'"
          class="vz:px-2.5 vz:py-1 vz:rounded-sm vz:text-xs vz:font-semibold vz:border vz:border-gray-300 vz:bg-white vz:text-regular vz:hover:bg-gray-100 vz:cursor-pointer vz:inline-flex vz:items-center vz:gap-1.5"
          @click="toggleAutoPlay"
        >
          <svg
            v-if="isAutoPlaying"
            class="vz:w-3.5 vz:h-3.5"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
          <svg
            v-else
            class="vz:w-3.5 vz:h-3.5"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <polygon points="6 4 20 12 6 20 6 4" />
          </svg>
          <span>{{ isAutoPlaying ? 'Pause' : 'Play' }}</span>
        </button>
        <button
          type="button"
          data-testid="slideshow-export-btn"
          aria-label="Export Slides"
          title="Export Slides"
          class="vz:px-2.5 vz:py-1 vz:rounded-sm vz:text-xs vz:font-semibold vz:border vz:border-gray-300 vz:bg-white vz:text-regular vz:hover:bg-gray-100 vz:cursor-pointer vz:inline-flex vz:items-center vz:gap-1.5"
          @click="isExportModalOpen = true"
        >
          <svg
            class="vz:w-3.5 vz:h-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span>Export</span>
        </button>

        <SelectField
          ariaLabel="Slide Template"
          testId="slideshow-template-select"
          size="sm"
          :modelValue="slideStore.slideTemplate"
          :options="SLIDE_TEMPLATES.map((tpl) => ({ value: tpl.id, label: tpl.name }))"
          @update:modelValue="(val) => slideStore.setSlideTemplate(val as SlideTemplateId)"
        />
      </div>

      <button
        v-show="isToggleVisible || isMenuOpen"
        id="menu-toggle"
        type="button"
        aria-label="Toggle Slide Menu"
        class="vz:w-9 vz:h-9 vz:bg-white/90 vz:border vz:border-gray-300 vz:shadow-md vz:rounded-full
               vz:flex vz:items-center vz:justify-center vz:hover:bg-white vz:cursor-pointer"
        @click="toggleMenu"
      >
        <span
          class="chevron vz:w-2.5 vz:h-2.5 vz:border-b-2 vz:border-r-2 vz:border-gray-800"
          :class="isMenuOpen ? 'vz:-rotate-135 vz:mt-1' : 'vz:rotate-45 vz:-mt-1'"
        ></span>
      </button>
    </div>

    <!-- Loading State -->
    <div
      v-if="productStore.loading || productStore.productNames.length === 0"
      class="vz:flex vz:items-center vz:justify-center vz:h-screen"
    >
      <LoadingIndicator :status="LoadingStatus.Loading" />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="visibleGroupSlides.length === 0"
      class="vz:flex vz:flex-col vz:items-center vz:justify-center vz:h-screen vz:gap-4 vz:text-regular"
    >
      <p class="vz:title-03">No slides selected for presentation.</p>
      <Button buttonVariant="primary" @click="goToExport">Select Slides</Button>
    </div>

    <!-- PPT and Slides -->
    <PPT v-else :key="isPrintMode ? 'print' : 'slide'" @pdf-ready="handlePdfReady">
      <Slide v-for="(item, slidePos) in visibleGroupSlides" :key="item.index">
        <SlideTemplateFrame
          :templateId="slideStore.slideTemplate"
          :title="item.slide.title"
          :slideNumber="slidePos + 1"
          :totalSlides="visibleGroupSlides.length"
          :showFooter="true"
        >
          <template v-if="!isPrintMode" #actions>
            <button
              v-for="choice in item.group.choices"
              :key="choice.type"
              type="button"
              class="vz:px-2 vz:py-0.5 vz:rounded-sm vz:text-xs vz:font-semibold vz:cursor-pointer"
              :class="getSlideshowChoiceClass(item.activeType === choice.type)"
              @click="slideStore.setGroupChartType(item.group.id, choice.type)"
            >
              {{ choice.label }}
            </button>
          </template>

          <DeckChart
            :chartId="`chart-${item.index}`"
            :renderer="item.slide.renderer"
            :options="item.slide.options"
            :d3Config="item.slide.d3Config"
          />
        </SlideTemplateFrame>
      </Slide>
    </PPT>

    <ExportModal :open="isExportModalOpen" @close="isExportModalOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, computed, ref, toRef, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import DeckChart from '~/components/DeckChart/index.vue'
import SlideTemplateFrame from '~/components/SlideTemplateFrame/index.vue'
import SelectField from '~/components/SelectField/index.vue'
import ExportModal from '~/components/ExportModal/index.vue'
import LoadingIndicator from '~/components/LoadingIndicator/index.vue'
import { LoadingStatus } from '~/components/LoadingIndicator/types'
import { useProductStore } from '~/composables/useProductClient'
import { useSlideStore } from '~/composables/useSlide'
import { useChartConfigs } from '~/composables/useChartConfigs'
import { SLIDE_TEMPLATES, getSlideTemplate, type SlideTemplateId } from '~/utils/slideTemplates'

const slideStore = useSlideStore()
const router = useRouter()
const route = useRoute()
const productStore = useProductStore()

const { chartGroups, resolveGroupSlide } = useChartConfigs(
  toRef(productStore, 'productNames'),
  toRef(productStore, 'productPrices'),
  { showChartTitle: false },
  toRef(productStore, 'products')
)

const isMenuOpen = ref(false)
const isExportModalOpen = ref(false)
const isAutoPlaying = ref(false)
const autoPlayTick = ref(0)
const currentSlideIndex = ref(0)
const isToggleVisible = ref(true)
let hideToggleTimeout: ReturnType<typeof setTimeout> | null = null
let autoPrintTimeout: ReturnType<typeof setTimeout> | null = null
let autoPlayInterval: ReturnType<typeof setInterval> | null = null

function stopAutoPlay() {
  isAutoPlaying.value = false
  if (autoPlayInterval) {
    clearInterval(autoPlayInterval)
    autoPlayInterval = null
  }
}

function toggleAutoPlay() {
  if (isAutoPlaying.value) {
    stopAutoPlay()
    return
  }
  
  isMenuOpen.value = false

  isAutoPlaying.value = true
  autoPlayTick.value += 1
  autoPlayInterval = setInterval(() => {
    const total = visibleGroupSlides.value.length
    if (total === 0) {
      stopAutoPlay()
      return
    }

    if (currentSlideIndex.value >= total - 1) {
      stopAutoPlay()
      currentSlideIndex.value = 0
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Home', code: 'Home', keyCode: 36, which: 36, bubbles: true })
      )
      return
    }

    currentSlideIndex.value += 1
    autoPlayTick.value += 1
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39, which: 39, bubbles: true })
    )
  }, 4000)
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
  resetInactivityTimer()
}

function goToExport() {
  isExportModalOpen.value = true
}

function goToDashboard() {
  router.push('/dashboard')
}

const isPrintMode = computed(() => 'print-pdf' in route.query)

const activeTemplate = computed(() => getSlideTemplate(slideStore.slideTemplate))

function getSlideshowChoiceClass(isActive: boolean): string {
  const isLightHeader = activeTemplate.value.layout === 'editorial'
  if (isLightHeader) {
    return isActive
      ? 'vz:bg-gray-900 vz:text-white'
      : 'vz:bg-gray-200 vz:text-gray-800 vz:hover:bg-gray-300'
  }
  return isActive
    ? 'vz:bg-white vz:text-gray-900'
    : 'vz:bg-white/15 vz:text-white vz:hover:bg-white/25'
}

const hideMenubar = computed(() => {
  return isPrintMode.value || route.query.autoPrint === 'true'
})

function resetInactivityTimer() {
  isToggleVisible.value = true
  if (hideToggleTimeout) clearTimeout(hideToggleTimeout)
  hideToggleTimeout = setTimeout(() => {
    if (!isMenuOpen.value) {
      isToggleVisible.value = false
    }
  }, 4000)
}

const visibleGroupSlides = computed(() => {
  return chartGroups.value
    .map((group, index) => {
      const activeType = slideStore.getGroupChartType(group.id, group.defaultType)
      return {
        group,
        activeType,
        slide: resolveGroupSlide(group, activeType),
        index,
      }
    })
    .filter(({ index }) => slideStore.chartSelectionMap.get(`chart-${index}`) !== false)
})

function triggerAutoPrintIfRequested() {
  const shouldAutoPrint = route.query.autoPrint === 'true'
  if (!shouldAutoPrint || visibleGroupSlides.value.length === 0) return

  if (autoPrintTimeout) clearTimeout(autoPrintTimeout)
  autoPrintTimeout = setTimeout(() => {
    window.print()
    const url = new URL(window.location.href)
    url.searchParams.delete('autoPrint')
    window.history.replaceState({}, document.title, url.toString())
  }, 300)
}

function handlePdfReady() {
  triggerAutoPrintIfRequested()
}

onMounted(async () => {
  await productStore.fetchData()
  if (slideStore.chartSelectionMap.size !== chartGroups.value.length) {
    slideStore.initializeChartMap(chartGroups.value.length)
  }

  await nextTick()

  if (!isPrintMode.value) {
    triggerAutoPrintIfRequested()
  }

  window.onafterprint = () => {
    router.replace('/slideshow')
  }

  resetInactivityTimer()
  window.addEventListener('mousemove', resetInactivityTimer)
  window.addEventListener('mousedown', resetInactivityTimer)
})

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', resetInactivityTimer)
  window.removeEventListener('mousedown', resetInactivityTimer)
  if (hideToggleTimeout) clearTimeout(hideToggleTimeout)
  if (autoPrintTimeout) clearTimeout(autoPrintTimeout)
  if (autoPlayInterval) clearInterval(autoPlayInterval)
  window.onafterprint = null
})
</script>

<style lang="scss">
@keyframes slideshow-progress {
  from {
    width: 0%;
  }
  to {
    width: 100%;
  }
}

.slideshow-progress-bar {
  animation: slideshow-progress 4s linear forwards;
}
</style>
