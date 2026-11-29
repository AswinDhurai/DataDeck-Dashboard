<template src="./index.html"></template>

<script setup lang="ts">
import type { Props, Emits } from './types'
import { ExportFormat } from './types'

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

function toggleDropdown() {
  if (props.isDisabled || !props.exportOptions || props.exportOptions.length === 0) {
    isOpen.value = false
    return
  }
  isOpen.value = !isOpen.value
}

function selectOption(value: ExportFormat) {
  emit('update:selectExportType', value)
  isOpen.value = false
}

function handleClickOutside(event: MouseEvent) {
  if (!dropdownRef.value?.contains(event.target as Node)) {
    isOpen.value = false
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    isOpen.value = false
  }
}

watch(
  () => [props.isDisabled, props.exportOptions?.length],
  ([disabled, len]) => {
    if (disabled || !len) {
      isOpen.value = false
    }
  }
)

onMounted(() => {
  document.addEventListener('click', handleClickOutside, true)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside, true)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped></style>
