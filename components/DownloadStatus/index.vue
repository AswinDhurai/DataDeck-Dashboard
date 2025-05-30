<template src="./index.html"></template>

<script setup lang="ts">

//Import
import { getDisplayStatus } from './utils'

// Import Type
import type { Props, DownloadStatusState } from './types'

//Prop
const props = defineProps<Props>()

//Computed
const displayStatus = computed(() => getDisplayStatus(props.status))

</script>

<style lang="scss"></style>
