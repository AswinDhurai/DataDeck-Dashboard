<template>
  <div class="vz:min-h-screen vz:flex vz:flex-col vz:bg-background">
    <!-- Header -->
    <header
      class="vz:text-regular vz:sticky vz:w-full vz:top-0
             vz:flex vz:justify-between vz:items-center vz:bg-gray-100
             vz:shadow-md vz:px-4 vz:py-2 vz:z-10"
    >
      <div class="vz:flex vz:items-center">
        <img :src="logoUrl" alt="FC LOGO" class="vz:h-8 vz:w-auto" />
      </div>
      <p class="vz:title-03 vz:self-center">DASHBOARD</p>
      <slot name="btn">
        <Button buttonVariant="primary" @click="goToSlideshow">Preview</Button>
      </slot>
    </header>

    <!-- Main Content -->
    <div class="vz:flex-1">
      <main class="vz:flex-1">
        <slot />
      </main>
    </div>

    <!-- Footer sticks to bottom -->
    <footer
      class="vz:text-regular vz:bg-gray-100 vz:flex vz:flex-col
             vz:justify-center vz:items-center
             vz:shadow-[-4px_-6px_5px_rgba(0,0,0,0.1)] vz:p-3"
    >
      <p class="vz:headline">© 2025 Formcept Technologies Pvt. Ltd. All rights reserved.</p>
      <p class="vz:label-01">Data on this Dashboard is provided by Formcept Technologies.</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import logoUrl from '~/assets/icons/Formcept logo.svg'

const router = useRouter()

function goToSlideshow() {
  router.push('/slideshow')
}
</script>
