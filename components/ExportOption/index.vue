<template src="./index.html"></template>

<script setup lang="ts">
    // imports
    // 1. Types Imports
    import type { Props, Emits} from './types'
    import { ExportFormat } from './types'
    import { selectedFormat } from './constants';

    // Props
    const props = defineProps<Props>()

    // Emits
    const emit = defineEmits<Emits>()

    // Refs
    const isOpen = ref(false)
    const dropdownRef = ref<HTMLElement | null>(null)

    // Reactive or Side-Effect Methods
    function toggleDropdown() {
      isOpen.value = !isOpen.value
    }

    function selectOption(value: ExportFormat) {
        emit('update:selectExportType', value)
        isOpen.value = false
    }
    // Handle click outside
    function handleClickOutside(event: MouseEvent) {
        if (!dropdownRef.value?.contains(event.target as Node)) {
            isOpen.value = false
        }
    }

    //Lifecycle hooks
    onMounted(() => {
    document.addEventListener('click', handleClickOutside, true)
    })

    onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside, true)
    })

</script>

<style scoped></style>

