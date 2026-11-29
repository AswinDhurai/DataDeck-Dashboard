<template src="./index.html"></template>

<script setup lang="ts">
import type { Props, Emits } from './types'
import SlideTemplateFrame from '~/components/SlideTemplateFrame/index.vue'

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<Emits>()
const attrs = useAttrs()

const internalChecked = computed({
  get: () => props.checked,
  set: (value: boolean) => emit('update:checked', value),
})

function toggleChecked() {
  if (props.disabled) return
  emit('update:checked', !internalChecked.value)
}
</script>

<style lang="scss"></style>
