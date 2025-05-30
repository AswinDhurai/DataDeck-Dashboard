<template src="./index.html" />

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  message: {
    type: String,
    default: 'An error occurred,',
  },
})

const emit = defineEmits<{
  (e: 'retry'): void
}>()

const handleRetry = () => {
  emit('retry') // Emit retry event when "try again" is clicked
}
</script>

<style lang="scss" scoped>

</style>
