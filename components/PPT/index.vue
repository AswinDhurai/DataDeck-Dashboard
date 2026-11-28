<template src="./index.html"></template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Reveal from 'reveal.js'
import 'reveal.js/dist/reveal.css'
import 'reveal.js/dist/theme/white.css'
import type { Props } from './types'

const props = defineProps<Props>()
const revealContainer = ref<HTMLElement | null>(null)
let revealInstance: Reveal.Api | null = null

const handleSlideChanged = () => {
  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 0)
}

onMounted(async () => {
  const config: Reveal.Options = {
    controlsLayout: 'edges',
    keyboard: true,
    mouseWheel: true,
    width: '100%',
    height: '100%',
    margin: 0,
    disableLayout: true,
    ...props.revealConfig,
  }

  const isMocked = Boolean((Reveal.initialize as any)?.mock)
  if (!isMocked && typeof (Reveal as any) === 'function' && revealContainer.value) {
    revealInstance = new (Reveal as any)(revealContainer.value, config)
    await revealInstance!.initialize()
    revealInstance!.addEventListener('slidechanged', handleSlideChanged)
  } else {
    await Reveal.initialize(config)
    Reveal.addEventListener('slidechanged', handleSlideChanged)
  }

  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 0)
})

onBeforeUnmount(() => {
  try {
    if (revealInstance) {
      revealInstance.removeEventListener('slidechanged', handleSlideChanged)
      revealInstance.destroy()
      revealInstance = null
    } else {
      Reveal.removeEventListener('slidechanged', handleSlideChanged)
      Reveal.destroy()
    }
  } catch {
    // Ignore cleanup errors when Reveal is mocked or not initialized
  }
})
</script>

<style lang="scss"></style>
