<template>
  <div class="vz:min-h-screen vz:flex vz:flex-col vz:bg-slate-50 vz:text-slate-900">
    <header
      class="vz:sticky vz:w-full vz:top-0 vz:z-20
             vz:bg-white/90 vz:backdrop-blur-md vz:border-b vz:border-slate-200"
    >
      <div class="vz:max-w-6xl vz:mx-auto vz:px-6 vz:py-3.5 vz:flex vz:justify-between vz:items-center">
        <NuxtLink to="/" class="vz:flex vz:items-center vz:gap-2.5 vz:no-underline vz:text-slate-900" data-testid="brand-mark">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            aria-label="DataDeck Logo"
            role="img"
          >
            <rect width="32" height="32" rx="8" fill="#1F1135" />
            <rect x="7" y="17" width="4" height="8" rx="1.5" fill="#4F46E5" />
            <rect x="14" y="11" width="4" height="14" rx="1.5" fill="#0EA5E9" />
            <rect x="21" y="7" width="4" height="18" rx="1.5" fill="#10B981" />
          </svg>
          <span class="vz:text-lg vz:font-bold vz:tracking-tight vz:text-slate-900">DataDeck</span>
        </NuxtLink>
        <p class="vz:text-sm vz:font-semibold vz:tracking-wider vz:uppercase vz:text-slate-500 vz:self-center">Dashboard</p>
        <div class="vz:flex vz:items-center vz:gap-2">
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
          <slot name="btn">
            <Button buttonVariant="primary" @click="goToSlideshow">Slideshow</Button>
          </slot>
        </div>
      </div>
    </header>

    <div class="vz:flex-1 vz:min-h-screen">
      <main class="vz:flex-1">
        <slot />
      </main>
    </div>

    <footer
      class="vz:border-t vz:border-slate-200 vz:bg-white vz:py-5 vz:text-center vz:text-xs vz:text-slate-500"
    >
      <p class="vz:font-semibold vz:text-slate-700">© 2026 DataDeck. All rights reserved.</p>
      <p class="vz:mt-1">Interactive analytics deck powered by open-source product data.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useTheme } from '~/composables/useTheme'

const router = useRouter()
const { theme, toggleTheme } = useTheme()

function goToSlideshow() {
  router.push('/slideshow')
}
</script>
