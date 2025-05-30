<template src="./index.html"></template>

<script setup lang="ts">
import type { Props } from './types';
import { ProgressColorValue, isValidColor } from './constants';

// Props
const props = withDefaults(defineProps<Props>(), {
    progressValue: 70,
    progressColor: ProgressColorValue.Success
})

// Refs
const barColor = ref<string>(props.progressColor);
const barWidth = ref(props.progressValue);
const outerBar = ref();
const outerBarWidth = ref(0);

const isNumber = (value: unknown): number => {
    if(typeof value === 'number' && !isNaN(value)){ return value; }
    return 0;
}

// Reactive methods
const updateValues = async () => {
    outerBarWidth.value = outerBar?.value?.getBoundingClientRect().width || 0;
    barColor.value = isValidColor(props.progressColor);
    if (props.progressValue > 100) {
        barWidth.value = outerBarWidth.value;
    }
    else if (props.progressValue < 0) {
        barWidth.value = 0;
    }
    else
        barWidth.value = ((outerBarWidth.value * isNumber(props.progressValue)) / 100);
}

// Watch
watchEffect(
    () => {
        updateValues();
    }
)

// Lifecycle Hooks
onMounted(() => {
    updateValues();
})
</script>

<style src="./index.scss" lang="scss"></style>
