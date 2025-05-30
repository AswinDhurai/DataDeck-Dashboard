<template src="./index.html"></template>

<script setup lang="ts">
import type { Props } from './types';
import { IconSizeLabel, IconSizeValue, baseFallBackIcon } from './constants';
import { validateIconName, setFallBack } from './utils';

// Props
const props = withDefaults(defineProps<Props>(), {
    iconName: baseFallBackIcon,
    iconSize: IconSizeLabel.Medium,
    fallBackIconName: baseFallBackIcon
})

// Refs
const setSize = ref<IconSizeValue>(IconSizeValue.medium);
const setFallBackIconName = ref<string>(setFallBack(props.fallBackIconName));
const setName = ref<string>(await validateIconName(props.iconName, setFallBackIconName.value));

// watchers
watchEffect(async () => {
    setName.value = await validateIconName(props.iconName, setFallBackIconName.value);
    setSize.value = IconSizeValue[props.iconSize] || IconSizeValue.small;
    setFallBackIconName.value = setFallBack(props.fallBackIconName);
})

onMounted(async () => {
    setName.value = await validateIconName(props.iconName, setFallBackIconName.value);
    setSize.value = IconSizeValue[props.iconSize] || IconSizeValue.small;
    setFallBackIconName.value = setFallBack(props.fallBackIconName); 
})


</script>