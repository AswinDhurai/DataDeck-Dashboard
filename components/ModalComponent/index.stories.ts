import ModalComponent from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'

export default {
  title: 'Components/ModalComponent',
  component: ModalComponent,
  argTypes: {
    title: { control: 'text' },
    subtitle: { control: 'text' },
    onConfirm: { action: 'confirm' },
    onCancel: { action: 'cancel' },
  },
} as Meta<typeof ModalComponent>

const Template: StoryFn<typeof ModalComponent> = (args) => ({
  components: { ModalComponent },
  setup() {
    return { args }
  },
  template: `<ModalComponent v-bind="args" @confirm="args.onConfirm" @cancel="args.onCancel" />`,
})

export const Default = Template.bind({})
Default.args = {
  title: 'Are you sure?',
  subtitle: 'Deletes Permanently.',
}

export const Custom = Template.bind({})
Custom.args = {
  title: 'Exit Slide?',
  subtitle: 'All progress will be lost.',
}

export const EmptyProps = Template.bind({})
EmptyProps.args = {
  title: '',
  subtitle: '',
}
