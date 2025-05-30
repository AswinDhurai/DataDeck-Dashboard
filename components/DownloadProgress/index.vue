<template src="./index.html"></template> 

<script setup lang="ts">

//Import Type
import type { Props, Emits } from './types'

//Prop
const props = withDefaults(defineProps<Props>(), {
  selectedSlides: 0,
  totalSlides: 0,
  downloadedSlides: 0,
})

//Emit
const emit = defineEmits<Emits>()

// Function to validate values
function validateSlideCount(val: number | null | undefined, label: string): number {
  if (typeof val !== 'number' || val < 0 || isNaN(val)) {
    throw new Error(`Invalid value for ${label}: ${val}. Must be a non-negative number.`)
  }
  return val
}

// Watch and validate on change
watch(
  () => [props.selectedSlides, props.totalSlides, props.downloadedSlides],
  ([sel, tot, down]) => {
    const selectedSlides = validateSlideCount(sel, 'selectedSlides')
    const totalSlides = validateSlideCount(tot, 'totalSlides')
    const downloadedSlides = validateSlideCount(down, 'downloadedSlides')

    emit('update:selectedSlides', selectedSlides)
    emit('update:downloadedSlides', downloadedSlides)
  },
  { immediate: true }
)
</script>

<style scoped></style>


