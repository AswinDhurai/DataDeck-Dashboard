<template src="./index.html"></template>

<script setup lang="ts">

//Import
import { Status } from './types'

//Import Type
import type { Props, Emits } from './types'

//Prop
const props = withDefaults(defineProps<Props>(),{
  title: "Slides Download",
  status: Status.Downloading
})

//Emit
const emit = defineEmits<Emits>()

//computed
const status = computed(() => props.status)

//function
function onRetry() {
  emit('retry')
}

function onCancel() {
  emit('cancel')
}

</script>

<style scoped></style>