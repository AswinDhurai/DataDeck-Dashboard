<template>
  <div class="vz:relative vz:inline-flex vz:items-center" :class="fullWidth ? 'vz:w-full' : ''">
    <select
      :value="modelValue"
      :aria-label="ariaLabel"
      :disabled="disabled"
      :data-testid="testId"
      class="vz:appearance-none vz:w-full vz:bg-white vz:border vz:border-gray-300 vz:rounded-sm
             vz:text-regular vz:font-medium vz:pr-7 vz:cursor-pointer
             vz:hover:border-gray-400 vz:focus:outline-none vz:focus:border-brand-active vz:focus:ring-1 vz:focus:ring-brand-active
             vz:disabled:opacity-50 vz:disabled:cursor-not-allowed"
      :class="size === 'sm' ? 'vz:px-2 vz:py-1 vz:text-xs' : 'vz:px-2.5 vz:py-1.5 vz:label-01'"
      @change="onChange"
    >
      <option
        v-for="opt in options"
        :key="opt.value"
        :value="opt.value"
      >
        {{ opt.label }}
      </option>
    </select>
    <span
      class="vz:pointer-events-none vz:absolute vz:right-2 vz:flex vz:items-center vz:text-gray-500"
      aria-hidden="true"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
  </div>
</template>

<script setup lang="ts">
export interface SelectOptionItem {
  value: string
  label: string
}

withDefaults(
  defineProps<{
    modelValue: string
    options: readonly SelectOptionItem[]
    ariaLabel?: string
    disabled?: boolean
    size?: 'sm' | 'md'
    fullWidth?: boolean
    testId?: string
  }>(),
  {
    ariaLabel: undefined,
    disabled: false,
    size: 'md',
    fullWidth: false,
    testId: undefined,
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

function onChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:modelValue', value)
  emit('change', value)
}
</script>
