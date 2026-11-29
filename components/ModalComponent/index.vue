<template src="./index.html"></template>

<script setup lang="ts">
    // imports
    import type { Props, Emits } from './types'
    
    // Props
    const props = withDefaults(defineProps<Props>(), {
      open: true,
      hideDefaultActions: false,
    })
 
    // Emits
    const emit = defineEmits<Emits>() 

    // Computed
    const fallbackTitle = computed(() =>
      props.title && props.title.trim() !== '' ? props.title : 'Are you sure?'
    )

    const fallbackSubtitle = computed(() =>
      props.subtitle && props.subtitle.trim() !== '' ? props.subtitle : 'Deletes Permanently.'
    )

    // Non-Reactive or Pure Methods
    function onConfirm() { 
      emit('confirm')
    } 
    function onCancel() { 
      emit('cancel') 
    } 

</script>

<style scoped></style>
