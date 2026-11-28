<template src="./index.html"></template>

<script setup lang="ts">
import { ButtonActionValue, ButtonTypeValue, ButtonVariantValue, IconButtonSizeValue, isValidIconButtonSize, isValidButtonVariant, isValidButtonAction } from './constants';
import type { Props } from './types';
import BaseIcon from '../BaseIcon/index.vue';

// Props
const props = withDefaults(defineProps<Props>(), {
    // props
    buttonType: ButtonTypeValue.Normal,
    iconButtonSize: IconButtonSizeValue.Large,
    buttonVariant: ButtonVariantValue.Primary,
    buttonAction: ButtonActionValue.Click,
    disabled: false
});

const emit = defineEmits([
    'click',
    'file-selected',
    'multiple-file-dropped'
])

const handleChange = (event: any) => {
    if(event.target.files.length > 1){
        emit('multiple-file-dropped');
        return;
    }
    const file = event.target.files[0];
    emit('file-selected', file);
}



// ref
const setButtonType = ref<ButtonTypeValue>(ButtonTypeValue.Normal);
const setIconButtonSize = ref<IconButtonSizeValue>(IconButtonSizeValue.Large);
const setButtonVariant = ref<string>(ButtonVariantValue.Primary);
const setButtonAction = ref<ButtonActionValue>(ButtonActionValue.Click);
const setIconButtonValue = ref<string>('fc:fallback-button-icon');

const slots = useSlots();

const syncButtonState = () => {
    setButtonVariant.value = isValidButtonVariant(props.buttonVariant) || ButtonVariantValue.Secondary;
    if (props.buttonType === 'icon') {
        // type set
        setButtonType.value = ButtonTypeValue.Icon;

        // size set
        setIconButtonSize.value = isValidIconButtonSize(props.iconButtonSize) || IconButtonSizeValue.Large;
        
        // variant set
        if (props.buttonVariant === 'primary') { 
            setButtonVariant.value = `icon-${ButtonVariantValue.Secondary}`; 
        }

        // icon value set
        const content = slots.default?.()?.[0]?.children;
        
        if (typeof content !== 'string') {
            setIconButtonValue.value = 'ph:infinity-bold';
        }
        else {
            setIconButtonValue.value = content.trim();
        }
    }
    else {
        setButtonType.value = ButtonTypeValue.Normal;
        // action set
        setButtonAction.value = isValidButtonAction(props.buttonAction) || ButtonActionValue.Click;
    }
};

onMounted(syncButtonState);
watch(
    () => [props.buttonType, props.iconButtonSize, props.buttonVariant, props.buttonAction],
    syncButtonState
);

</script>

<style lang="scss" src="./index.scss"></style>
