<template>
  <div class="vz:min-h-screen vz:bg-slate-50 vz:text-slate-900 vz:flex vz:flex-col">
    <!-- Top Navigation -->
    <header class="vz:sticky vz:top-0 vz:z-20 vz:bg-white/90 vz:backdrop-blur-md vz:border-b vz:border-slate-200">
      <div class="vz:max-w-6xl vz:mx-auto vz:px-6 vz:py-3.5 vz:flex vz:items-center vz:justify-between">
        <div class="vz:flex vz:items-center vz:gap-2.5">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-label="DataDeck Logo" role="img">
            <rect width="32" height="32" rx="8" fill="#1F1135" />
            <rect x="7" y="17" width="4" height="8" rx="1.5" fill="#4F46E5" />
            <rect x="14" y="11" width="4" height="14" rx="1.5" fill="#0EA5E9" />
            <rect x="21" y="7" width="4" height="18" rx="1.5" fill="#10B981" />
          </svg>
          <span class="vz:text-lg vz:font-bold vz:tracking-tight vz:text-slate-900">DataDeck</span>
        </div>

        <nav class="vz:flex vz:items-center vz:gap-3">
          <button
            type="button"
            data-testid="landing-theme-toggle"
            :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            class="vz:inline-flex vz:items-center vz:gap-1.5 vz:px-2.5 vz:py-1.5 vz:rounded-md vz:text-xs vz:font-medium vz:border vz:border-slate-200 vz:text-slate-700 vz:hover:bg-slate-100 vz:transition-colors vz:cursor-pointer"
            @click="toggleTheme"
          >
            <svg
              v-if="theme === 'dark'"
              class="vz:w-3.5 vz:h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg
              v-else
              class="vz:w-3.5 vz:h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <span>{{ theme === 'dark' ? 'Light' : 'Dark' }}</span>
          </button>
          <NuxtLink
            to="/slideshow"
            class="vz:px-3.5 vz:py-1.5 vz:rounded-md vz:text-sm vz:font-medium vz:text-slate-600 vz:hover:text-slate-900 vz:hover:bg-slate-100"
          >
            Slideshow
          </NuxtLink>
          <NuxtLink
            to="/dashboard"
            class="vz:px-4 vz:py-1.5 vz:rounded-md vz:text-sm vz:font-semibold vz:bg-indigo-600 vz:text-white vz:hover:bg-indigo-700 vz:shadow-xs"
          >
            Open Dashboard
          </NuxtLink>
        </nav>
      </div>
    </header>

    <!-- Hero Section -->
    <main class="vz:flex-1">
      <section class="vz:max-w-6xl vz:mx-auto vz:px-6 vz:pt-16 vz:pb-12 vz:text-center">
        <div class="vz:inline-flex vz:items-center vz:gap-2 vz:px-3 vz:py-1 vz:rounded-full vz:bg-indigo-50 vz:border vz:border-indigo-200 vz:text-indigo-700 vz:text-xs vz:font-semibold vz:mb-6">
          <span class="vz:w-2 vz:h-2 vz:rounded-full vz:bg-indigo-600"></span>
          17 Interactive Charts • 5 Live Datasets • High-DPI PPTX &amp; PDF
        </div>

        <h1 class="vz:text-4xl vz:md:text-5xl vz:font-extrabold vz:tracking-tight vz:text-slate-900 vz:max-w-3xl vz:mx-auto vz:leading-tight">
          Turn live API data into presentation-ready decks in seconds
        </h1>

        <p class="vz:mt-4 vz:text-base vz:md:text-lg vz:text-slate-600 vz:max-w-2xl vz:mx-auto">
          Explore structured datasets with ECharts and D3.js, switch chart types in one click, preview in custom slide templates, and export crisp 16:9 PowerPoint or PDF files.
        </p>

        <div class="vz:mt-8 vz:flex vz:flex-wrap vz:items-center vz:justify-center vz:gap-3">
          <NuxtLink
            to="/dashboard"
            class="vz:px-6 vz:py-3 vz:rounded-lg vz:text-sm vz:font-semibold vz:bg-indigo-600 vz:text-white vz:hover:bg-indigo-700 vz:shadow-sm"
          >
            Launch Dashboard
          </NuxtLink>
          <NuxtLink
            to="/slideshow"
            class="vz:px-6 vz:py-3 vz:rounded-lg vz:text-sm vz:font-semibold vz:bg-white vz:text-slate-800 vz:border vz:border-slate-300 vz:hover:bg-slate-100"
          >
            View Slideshow
          </NuxtLink>
        </div>
      </section>

      <!-- Bento Feature Grid -->
      <section class="vz:max-w-6xl vz:mx-auto vz:px-6 vz:py-8">
        <div class="vz:grid vz:grid-cols-1 vz:md:grid-cols-2 vz:lg:grid-cols-4 vz:gap-5">
          <div class="vz:bg-white vz:border vz:border-slate-200 vz:rounded-xl vz:p-5 vz:shadow-xs">
            <div class="vz:w-9 vz:h-9 vz:rounded-lg vz:bg-indigo-50 vz:text-indigo-600 vz:flex vz:items-center vz:justify-center vz:font-bold vz:text-sm vz:mb-3">
              01
            </div>
            <h2 class="vz:text-base vz:font-bold vz:text-slate-900">Multi-Endpoint Data</h2>
            <p class="vz:mt-1.5 vz:text-sm vz:text-slate-600">
              Switch seamlessly between Products, Carts, Recipes, Users, and Posts from DummyJSON.
            </p>
          </div>

          <div class="vz:bg-white vz:border vz:border-slate-200 vz:rounded-xl vz:p-5 vz:shadow-xs">
            <div class="vz:w-9 vz:h-9 vz:rounded-lg vz:bg-sky-50 vz:text-sky-600 vz:flex vz:items-center vz:justify-center vz:font-bold vz:text-sm vz:mb-3">
              02
            </div>
            <h2 class="vz:text-base vz:font-bold vz:text-slate-900">17 Chart Types</h2>
            <p class="vz:mt-1.5 vz:text-sm vz:text-slate-600">
              4 ECharts &amp; 13 D3.js visualizations grouped by data structure with unified tooltips.
            </p>
          </div>

          <div class="vz:bg-white vz:border vz:border-slate-200 vz:rounded-xl vz:p-5 vz:shadow-xs">
            <div class="vz:w-9 vz:h-9 vz:rounded-lg vz:bg-emerald-50 vz:text-emerald-600 vz:flex vz:items-center vz:justify-center vz:font-bold vz:text-sm vz:mb-3">
              03
            </div>
            <h2 class="vz:text-base vz:font-bold vz:text-slate-900">5 Slide Templates</h2>
            <p class="vz:mt-1.5 vz:text-sm vz:text-slate-600">
              Executive Slate, Midnight Dark, Editorial Minimal, Split Sidebar, and Clean Ocean.
            </p>
          </div>

          <div class="vz:bg-white vz:border vz:border-slate-200 vz:rounded-xl vz:p-5 vz:shadow-xs">
            <div class="vz:w-9 vz:h-9 vz:rounded-lg vz:bg-amber-50 vz:text-amber-600 vz:flex vz:items-center vz:justify-center vz:font-bold vz:text-sm vz:mb-3">
              04
            </div>
            <h2 class="vz:text-base vz:font-bold vz:text-slate-900">4× High-DPI Export</h2>
            <p class="vz:mt-1.5 vz:text-sm vz:text-slate-600">
              Download crisp 16:9 PowerPoint (.pptx) and PDF (.pdf) decks with zero browser print dialogs.
            </p>
          </div>
        </div>
      </section>

      <!-- 3-Step Workflow Strip -->
      <section class="vz:max-w-6xl vz:mx-auto vz:px-6 vz:py-10">
        <div class="vz:bg-white vz:border vz:border-slate-200 vz:rounded-xl vz:p-6 vz:md:p-8 vz:flex vz:flex-col vz:md:flex-row vz:items-start vz:md:items-center vz:justify-between vz:gap-6">
          <div>
            <h3 class="vz:text-lg vz:font-bold vz:text-slate-900">Simple 3-Step Workflow</h3>
            <p class="vz:text-sm vz:text-slate-600 vz:mt-1">
              Pick a dataset on the dashboard → switch chart types → present or export your deck.
            </p>
          </div>
          <NuxtLink
            to="/dashboard"
            class="vz:shrink-0 vz:px-5 vz:py-2.5 vz:rounded-lg vz:text-sm vz:font-semibold vz:bg-slate-900 vz:text-white vz:hover:bg-slate-800"
          >
            Get Started →
          </NuxtLink>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="vz:border-t vz:border-slate-200 vz:bg-white vz:py-5 vz:text-center vz:text-xs vz:text-slate-500">
      © 2026 DataDeck. Interactive analytics &amp; presentation deck.
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme'

const { theme, toggleTheme } = useTheme()
</script>
