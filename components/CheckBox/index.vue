<template src="./index.html"></template>

<script setup lang="ts">

//Import types
import type { Props, Emits } from './types'

//Props
const props = defineProps<Props>()

//Emits
const emit = defineEmits<Emits>()

//Const
const uniqueId = `checkbox-${Math.random().toString(36).substring(2, 9)}`

//function
const toggleCheck = () => {
  if (props.disabled) return

  if (props.indeterminate) {
    emit('update:indeterminate', false)  // Reset indeterminate
    emit('update:modelValue', true) // Select all when toggling from mixed state
  } else {
    emit('update:modelValue', !props.modelValue)
  }
}

</script>

<style src="./index.scss" lang="scss"></style>