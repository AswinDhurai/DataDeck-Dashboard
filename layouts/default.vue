<template>

<div class="vz:min-h-screen vz:flex vz:flex-col">
  <!-- Header -->
  <div
    class="vz:text-regular vz:fixed vz:w-full vz:top-0
            vz:flex vz:justify-between vz:bg-gray-100
            vz:shadow-lg vz:p-2 vz:z-10"
  >
    <div class="vz:flex vz:items-center">
      <img src="/assets/icons/Formcept logo.svg" alt="FC LOGO">
    </div>
    <p class="vz:title-03 vz:self-center">DASHBOARD</p>
    <slot name="btn">
      <Button @click="goToSlideshow">Preview</Button>
    </slot>
  </div>

  <!-- Push content below fixed header -->
  <div class="vz:vz:flex-1">
    <main class="vz:flex-1">
      <slot/>
    </main>
  </div>

  <!-- Footer sticks to bottom -->
  <div
    class="vz:text-regular vz:bg-gray-100 vz:flex vz:flex-col
            vz:justify-center vz:items-center
            vz:shadow-[-4px_-6px_5px_rgba(0,0,0,0.1)] vz:p-2"
  >
    <p class="vz:headline">© 2025 Formcept Technologies Pvt. Ltd. All rights reserved.</p>
    <p class="vz:label-01">Data on this Dashboard is provided by Formcept Technologies.</p>
  </div>
</div>

</template>

<script setup>
import { useRouter } from 'vue-router'
  const router = useRouter()

  // function goToSlideshow() {
  //   router.push('/slideshow')
  // }
  function goToSlideshow() {
    window.location.href='/slideshow'
  }
</script>