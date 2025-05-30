export type Props = {
  modelValue: boolean
  disabled?: boolean
  indeterminate?: boolean
  label?: string
  id?: string
  }
  
  export type Emits = {
  'update:modelValue': [value: boolean]
  'update:indeterminate': [value: boolean]
  }