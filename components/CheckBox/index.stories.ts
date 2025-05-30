// components/Checkbox.stories.ts
import Checkbox from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'

export default {
  title: 'Components/Checkbox',
  component: Checkbox,
  argTypes: {
    modelValue: { control: 'boolean' },
    disabled: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    label: { control: 'text' },
  },
} as Meta<typeof Checkbox>

const Template: StoryFn<typeof Checkbox> = (args, { updateArgs }) => ({
  components: { Checkbox },
  setup() {
    const onUpdate = (val: boolean) => updateArgs({ modelValue: val })
    return { args, onUpdate }
  },
  template: `
    <Checkbox
      v-bind="args"
      @update:modelValue="onUpdate"
    />
  `,
})

export const Default = Template.bind({})
Default.args = {
  modelValue: false,
  label: 'Accept Terms',
}

export const Checked = Template.bind({})
Checked.args = {
  modelValue: true,
  label: 'Accept Terms',
}

export const Indeterminate = Template.bind({})
Indeterminate.args = {
  indeterminate: true,
  label: 'Partially Selected',
}

export const Disabled = Template.bind({})
Disabled.args = {
  disabled: true,
  label: 'Disabled Option',
}

export const NoLabel = Template.bind({})
NoLabel.args = {
  modelValue: false,
}
