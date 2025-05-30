<template src="./index.html"></template>

<script setup lang="ts">

// Imports
import type { Props, Emits } from './types'

//Prop
const props = defineProps<Props>()

//Emit
const emit = defineEmits<Emits>()

//const
const attrs = useAttrs()

//computed
const internalChecked = computed({
  get: () => props.checked,
  set: (value: boolean) => emit('update:checked', value),
})

//function for toggling checkbox
function toggleChecked() {
  emit('update:checked', !internalChecked.value)
}
</script>

<style lang="scss"></style>
