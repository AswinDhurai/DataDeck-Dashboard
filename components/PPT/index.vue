<template src="./index.html"></template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Reveal from 'reveal.js'
import 'reveal.js/dist/reveal.css'
import 'reveal.js/dist/theme/white.css'
import type { Props } from './types'

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'pdf-ready'): void
}>()

const revealContainer = ref<HTMLElement | null>(null)
let revealInstance: Reveal.Api | null = null

const handleSlideChanged = () => {
  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 0)
}

const handlePdfReady = () => {
  if (revealContainer.value) {
    const sections = revealContainer.value.querySelectorAll('section')
    sections.forEach((section) => {
      section.removeAttribute('hidden')
      section.removeAttribute('aria-hidden')
      section.style.display = 'block'
      section.style.top = '0px'
      section.style.left = '0px'
      section.style.width = '100%'
      section.style.height = '100%'
    })
  }
  window.dispatchEvent(new Event('resize'))
  requestAnimationFrame(() => {
    window.dispatchEvent(new Event('resize'))
    emit('pdf-ready')
  })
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
    revealInstance!.addEventListener('pdf-ready', handlePdfReady)
    revealInstance!.addEventListener('slidechanged', handleSlideChanged)
    await revealInstance!.initialize()
  } else {
    Reveal.addEventListener('pdf-ready', handlePdfReady)
    Reveal.addEventListener('slidechanged', handleSlideChanged)
    await Reveal.initialize(config)
  }

  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 0)
})

onBeforeUnmount(() => {
  try {
    if (revealInstance) {
      revealInstance.removeEventListener('pdf-ready', handlePdfReady)
      revealInstance.removeEventListener('slidechanged', handleSlideChanged)
      revealInstance.destroy()
      revealInstance = null
    } else {
      Reveal.removeEventListener('pdf-ready', handlePdfReady)
      Reveal.removeEventListener('slidechanged', handleSlideChanged)
      Reveal.destroy()
    }
  } catch {
    // Ignore cleanup errors when Reveal is mocked or not initialized
  } finally {
    document.documentElement.classList.remove('reveal-print', 'print-pdf', 'reveal-full-page')
    document.body.style.removeProperty('width')
    document.body.style.removeProperty('height')
  }
})
</script>

<style lang="scss">
html.reveal-print .vz\:w-screen.vz\:h-screen {
  width: auto !important;
  height: auto !important;
  overflow: visible !important;
}

html.reveal-print .reveal .slides .pdf-page > section,
html.reveal-print .reveal .slides section,
html.reveal-print .reveal .slides section[hidden] {
  display: block !important;
  visibility: visible !important;
  top: 0 !important;
  left: 0 !important;
  width: 100% !important;
  height: 100% !important;
}
</style>
