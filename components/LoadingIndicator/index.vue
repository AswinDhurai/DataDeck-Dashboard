<template src="./index.html"></template>

<script setup lang="ts">
import { defineProps } from 'vue'
import { LoadingStatus } from './types'

const { status } = defineProps<{
  status: LoadingStatus
}>()
</script>

<style scoped>
</style>
