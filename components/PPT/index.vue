<template src="./index.html"></template>

<script setup lang="ts">

//Import
import { onMounted, onBeforeUnmount } from 'vue'
import Reveal from 'reveal.js'
import 'reveal.js/dist/reveal.css'
import 'reveal.js/dist/theme/white.css'

//Import Types
import type { Props } from './types'

//Props
const props = defineProps<Props>()

// LifeCycle Hooks
onMounted(() => {
  Reveal.initialize({
    controlsLayout: 'edges',
    keyboard: true,
    mouseWheel: true,
    width: '100%',
    height: '100%',
    margin: 0,
    disableLayout: true,
    ...props.revealConfig
  })

  setTimeout(() => {
    window.dispatchEvent(new Event('resize'))
  }, 0)

  Reveal.addEventListener('slidechanged', () => {
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'))
    }, 0)
  })
})

</script>

<style lang="scss"></style>
