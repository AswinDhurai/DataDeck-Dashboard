<template>
  <div class="reveal-container">

    <!-- Menubar -->
    <div class="vz:relative" v-if="!hideMenubar">
      <div
        id="menu-toggle"
        class="vz:absolute vz:top-1 vz:right-1 vz:w-8 vz:h-8 
        vz:bg-gray-400/50 vz:rounded-full vz:flex vz:items-center vz:justify-center 
        vz:hover:bg-gray-500 vz:cursor-pointer vz:transition-transform vz:duration-200 vz:z-10"
        onclick="toggleChevron(event)"
      >
        <div
          class="chevron vz:w-2 vz:h-2 vz:border-b-2 vz:border-r-2 
          vz:border-white vz:rotate-45 vz:transition-transform vz:duration-200"
        >
        </div>
      </div>

      <div
        id="menubar"
        class="vz:absolute vz:hidden vz:top-0 vz:w-full vz:border-1 vz:border-gray-500 vz:items-center
        vz:justify-end vz:transition-transform vz:duration-200 vz:bg-white/10 vz:backdrop-blur-sm vz:px-10 vz:py-1 vz:z-5"
      >
        <Button class="vz:text-black" 
          :buttonType="'icon'" 
          iconButtonSize="'icon-x-large'" 
          :buttonVariant="'tertiary'" 
          buttonAction="click" 
          @click="goToDashboard">lets-icons:back</Button>
        <Button class="vz:text-black" 
          :buttonType="'icon'" 
          iconButtonSize="'icon-x-large'" 
          :buttonVariant="'tertiary'" 
          buttonAction="click" 
          @click="goToExport">uil:export</Button>
      </div>
    </div>
    
    <!-- PPT and Slides -->
    <PPT>
      <Slide v-for="(options, index) in visibleChartConfigs" :key="index">
        <!-- Enthusiastic Title -->
        <div class="vz:bg-linear-to-r vz:from-black vz:to-purple-800">
          <div class="vz:text-white vz:title-02 vz:bg-clip-text vz:my-2 vz:tracking-tight">
            {{ options.title?.text || `Chart ${index + 1}` }}
          </div>
        </div>
        <!-- Chart component should take all remaining height -->
        <ChartComponent
          :chartId="`chart-${index}`"
          :options="options"
        />
      </Slide>
    </PPT>

  </div>
</template>

<script setup lang="ts">
import { onMounted,onBeforeUnmount, computed, ref } from 'vue'
import ChartComponent from '~/components/ChartComponent/index.vue'
import type { EChartsOption } from 'echarts'
import { useRouter } from 'vue-router'
import { useMecbotStore } from '~/composables/useMecbotClient'
import { useRoute } from 'vue-router'
import { useSlideStore } from '~/composables/useSlide'
const slideStore = useSlideStore()

const selectedSlideCount = computed(() => {
  return Array.from(slideStore.chartSelectionMap.values()).filter(Boolean).length
})
// Access the current route
const router = useRouter()
const route = useRoute()
const mecbot = useMecbotStore()
await mecbot.fetchData()

// function goToExport() {
//   router.push('/export')
// }
function goToExport() {
    window.location.href='/export'
  }
// function goToDashboard() {
//   router.push('/dashboard') 
// }
function goToDashboard() {
    window.location.href='/dashboard'
  }

onMounted(() => {
  const urlParams = new URLSearchParams(window.location.search)
  const shouldAutoPrint = urlParams.get('autoPrint') === 'true'

  if (shouldAutoPrint) {
    // Delay until Reveal.js and the page fully initialize
    setTimeout(() => {
      window.print()

      // Optional: clean up the URL after printing
      const url = new URL(window.location.href)
      url.searchParams.delete('autoPrint')
      window.history.replaceState({}, document.title, url.toString())
    }, 1000) // You may adjust delay depending on load time
  }
  
  window.onafterprint = (event) => {
    window.location.href = '/slideshow'
  };

})

// Menubar toggle 
declare global {
  interface Window {
    toggleChevron: (event: MouseEvent) => void;
  }
}
window.toggleChevron = (event) => {
  const toggleBtn = event.currentTarget as HTMLElement;
  const chevron = toggleBtn.querySelector(".chevron") as HTMLElement;
  const menubar = document.getElementById("menubar") as HTMLElement;

  const isVisible = menubar.classList.contains("vz:flex");

  if (isVisible) {
  menubar.classList.remove("vz:flex");
  menubar.classList.add("vz:hidden");

  // Chevron points DOWN when menubar is hidden
  chevron.classList.remove("vz:-rotate-135");
  chevron.classList.add("vz:rotate-45");
} else {
  menubar.classList.remove("vz:hidden");
  menubar.classList.add("vz:flex");

  // Chevron points UP when menubar is visible
  chevron.classList.remove("vz:rotate-45");
  chevron.classList.add("vz:-rotate-135");
}

};

// Store timeout ID
let hideToggleTimeout: ReturnType<typeof setTimeout>;

// Function to hide both toggle and menubar
function hideMenuToggleAndMenubar() {
  const toggleBtn = document.getElementById('menu-toggle');
  const menubar = document.getElementById('menubar');

  if (menubar?.classList.contains('vz:flex')) {
    menubar.classList.remove('vz:flex');
    menubar.classList.add('vz:hidden');
  }

  // Reset chevron to default (DOWN) state when hiding
  const chevron = toggleBtn?.querySelector('.chevron');
  if (chevron) {
    chevron.classList.remove('vz:-rotate-135'); // remove UP
    chevron.classList.add('vz:rotate-45');      // add DOWN
  }

  // Hide the toggle button itself
  if (toggleBtn) toggleBtn.style.display = 'none';
}

// Function to show toggle button in default state
function showMenuToggle() {
  const toggleBtn = document.getElementById('menu-toggle');
  const menubar = document.getElementById('menubar');
  const chevron = toggleBtn?.querySelector('.chevron');

  if (toggleBtn) toggleBtn.style.display = 'flex';

  if (chevron) {
    if (menubar?.classList.contains('vz:flex')) {
      // Menubar is open → rotate chevron UP
      chevron.classList.remove('vz:rotate-45');    // remove DOWN
      chevron.classList.add('vz:-rotate-135');     // add UP
    } else {
      // Menubar is closed → rotate chevron DOWN
      chevron.classList.remove('vz:-rotate-135');  // remove UP
      chevron.classList.add('vz:rotate-45');       // add DOWN
    }
  }
}

// Hide menubar if the quer string is /?print-pdf
const hideMenubar = computed(() => {
  const query = route.query
  return 'print-pdf' in query || query.autoPrint === 'true'
})

// Reset timer on activity
function resetInactivityTimer() {
  showMenuToggle();
  clearTimeout(hideToggleTimeout);
  hideToggleTimeout = setTimeout(() => {
    hideMenuToggleAndMenubar();
  }, 4000);
}

onMounted(() => {
  // Start initial auto-hide
  hideToggleTimeout = setTimeout(() => {
    hideMenuToggleAndMenubar();
  }, 4000);

  // Detect user activity
  window.addEventListener('mousemove', resetInactivityTimer);
  window.addEventListener('mousedown', resetInactivityTimer);
});

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', resetInactivityTimer);
  window.removeEventListener('mousedown', resetInactivityTimer);
  clearTimeout(hideToggleTimeout);
});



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

const chartConfigs = ref<EChartsOption[]>([
  {
    title: { text: 'Product Sales Price (Pie)', left: 'center', padding: 20, show: false },
    tooltip: { trigger: 'item' },
    legend: { orient: 'horizontal', top: 'bottom', padding: 20 },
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
    title: { text: 'Product Sales Price (Bar)', left: 'center', padding: 20, show: false },
    tooltip: { trigger: 'item' },
    xAxis: {
      type: 'category',
      name: 'Product Name',
      nameLocation: 'middle',
      nameGap: 40,
      data: mecbot.productNames
    },
    yAxis: {
      type: 'value',
      name: 'Sales Price',
      nameLocation: 'middle',
      nameTextStyle: { padding: 30 }
    },
    series: [{ type: 'bar', data: mecbot.productPrices }]
  },
  {
    title: { text: 'Product Sales Price (Line)', left: 'center', padding: 20, show: false },
    tooltip: { trigger: 'item' },
    xAxis: {
      type: 'category',
      name: 'Product Name',
      nameLocation: 'middle',
      nameGap: 40,
      data: mecbot.productNames
    },
    yAxis: {
      type: 'value',
      name: 'Sales Price',
      nameLocation: 'middle',
      nameTextStyle: { padding: 30 }
    },
    series: [
      {
        type: 'line',
        data: mecbot.productPrices,
        lineStyle: { color: '#5470C6' }
      }
    ]
  },
  {
    title: { text: 'Product Sales Price (Smooth Area Line)', left: 'center', padding: 20, show: false },
    tooltip: { trigger: 'item' },
    xAxis: {
      type: 'category',
      name: 'Product Name',
      nameLocation: 'middle',
      nameGap: 40,
      data: mecbot.productNames
    },
    yAxis: {
      type: 'value',
      name: 'Sales Price',
      nameLocation: 'middle',
      nameTextStyle: { padding: 30 }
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
])
onMounted(() => {
  // Initialize chart map only if not already initialized
  if (slideStore.chartSelectionMap.size === 0) {
    slideStore.initializeChartMap(chartConfigs.value.length)
  }

  console.log('chartSelectionMap on Slideshow page:', Array.from(slideStore.chartSelectionMap.entries()))
})
const visibleChartConfigs = computed(() => {
  return chartConfigs.value.filter((_, index) =>
    slideStore.chartSelectionMap.get(`chart-${index}`) === true
  )
})


</script>

<style lang="scss"></style>