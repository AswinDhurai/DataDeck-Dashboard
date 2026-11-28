<template>
  <div class="reveal-container vz:relative vz:w-screen vz:h-screen">
    <!-- Menubar -->
    <div v-if="!hideMenubar" class="vz:fixed vz:top-3 vz:right-3 vz:z-30 vz:flex vz:items-center vz:gap-2">
      <div
        v-if="isMenuOpen"
        id="menubar"
        class="vz:flex vz:items-center vz:gap-2 vz:rounded-lg vz:border vz:border-gray-200
               vz:bg-white/95 vz:backdrop-blur-sm vz:shadow-lg vz:px-2 vz:py-1"
      >
        <Button
          class="vz:text-regular"
          aria-label="Back to Dashboard"
          title="Back to Dashboard"
          :buttonType="'icon'"
          iconButtonSize="icon-medium"
          :buttonVariant="'tertiary'"
          buttonAction="click"
          @click="goToDashboard"
        >lets-icons:back</Button>
        <Button
          class="vz:text-regular"
          aria-label="Export Slides"
          title="Export Slides"
          :buttonType="'icon'"
          iconButtonSize="icon-medium"
          :buttonVariant="'tertiary'"
          buttonAction="click"
          @click="goToExport"
        >uil:export</Button>
      </div>

      <button
        v-show="isToggleVisible || isMenuOpen"
        id="menu-toggle"
        type="button"
        aria-label="Toggle Slide Menu"
        class="vz:w-9 vz:h-9 vz:bg-white/90 vz:border vz:border-gray-300 vz:shadow-md vz:rounded-full
               vz:flex vz:items-center vz:justify-center vz:hover:bg-white vz:cursor-pointer
               vz:transition-all vz:duration-200"
        @click="toggleMenu"
      >
        <span
          class="chevron vz:w-2.5 vz:h-2.5 vz:border-b-2 vz:border-r-2 vz:border-gray-800
                 vz:transition-transform vz:duration-200"
          :class="isMenuOpen ? 'vz:-rotate-135 vz:mt-1' : 'vz:rotate-45 vz:-mt-1'"
        ></span>
      </button>
    </div>

    <!-- Loading State -->
    <div
      v-if="mecbot.loading || mecbot.productNames.length === 0"
      class="vz:flex vz:items-center vz:justify-center vz:h-screen"
    >
      <LoadingIndicator :status="LoadingStatus.Loading" />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="visibleChartConfigs.length === 0"
      class="vz:flex vz:flex-col vz:items-center vz:justify-center vz:h-screen vz:gap-4 vz:text-regular"
    >
      <p class="vz:title-03">No slides selected for presentation.</p>
      <Button buttonVariant="primary" @click="goToExport">Select Slides</Button>
    </div>

    <!-- PPT and Slides -->
    <PPT v-else>
      <Slide v-for="item in visibleChartConfigs" :key="item.index">
        <!-- Title -->
        <div class="vz:bg-linear-to-r vz:from-black vz:to-purple-800 vz:px-6 vz:py-3 vz:shrink-0">
          <div class="vz:text-white vz:title-02 vz:tracking-tight">
            {{ (item.options.title as any)?.text || `Chart ${item.index + 1}` }}
          </div>
        </div>
        <!-- Chart component takes remaining height -->
        <div class="vz:flex-1 vz:min-h-0 vz:w-full vz:p-4 vz:bg-white">
          <ChartComponent
            :chartId="`chart-${item.index}`"
            :options="item.options"
          />
        </div>
      </Slide>
    </PPT>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, computed, ref, toRef } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import ChartComponent from '~/components/ChartComponent/index.vue'
import LoadingIndicator from '~/components/LoadingIndicator/index.vue'
import { LoadingStatus } from '~/components/LoadingIndicator/types'
import { useMecbotStore } from '~/composables/useMecbotClient'
import { useSlideStore } from '~/composables/useSlide'
import { useChartConfigs } from '~/composables/useChartConfigs'

const slideStore = useSlideStore()
const router = useRouter()
const route = useRoute()
const mecbot = useMecbotStore()

const { chartConfigs } = useChartConfigs(
  toRef(mecbot, 'productNames'),
  toRef(mecbot, 'productPrices'),
  { showChartTitle: false }
)

const isMenuOpen = ref(false)
const isToggleVisible = ref(true)
let hideToggleTimeout: ReturnType<typeof setTimeout> | null = null

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
  resetInactivityTimer()
}

function goToExport() {
  router.push('/export')
}

function goToDashboard() {
  router.push('/dashboard')
}

const hideMenubar = computed(() => {
  const query = route.query
  return 'print-pdf' in query || query.autoPrint === 'true'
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

onMounted(async () => {
  await mecbot.fetchData()
  if (slideStore.chartSelectionMap.size === 0) {
    slideStore.initializeChartMap(chartConfigs.value.length)
  }

  const urlParams = new URLSearchParams(window.location.search)
  const shouldAutoPrint = urlParams.get('autoPrint') === 'true'

  if (shouldAutoPrint) {
    setTimeout(() => {
      window.print()
      const url = new URL(window.location.href)
      url.searchParams.delete('autoPrint')
      window.history.replaceState({}, document.title, url.toString())
    }, 1000)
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
  window.onafterprint = null
})

const visibleChartConfigs = computed(() => {
  return chartConfigs.value
    .map((options, index) => ({ options, index }))
    .filter(({ index }) => slideStore.chartSelectionMap.get(`chart-${index}`) !== false)
})
</script>

<style lang="scss"></style>
