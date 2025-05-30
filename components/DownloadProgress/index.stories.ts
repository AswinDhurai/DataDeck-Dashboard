import type { Props } from './types'
import DownloadProgress from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'

const meta: Meta<Props> = {
  title: 'Components/DownloadProgress',
  component: DownloadProgress,
  argTypes: {
    label: { control: 'text' },
    selectedSlides: { control: 'number' },
    totalSlides: { control: 'number' },
    downloadedSlides: { control: 'number' },
    isDownloadMode: { control: 'boolean' },
  },
}

export default meta

const Template: StoryFn<Props> = (args) => ({
  components: { DownloadProgress },
  setup() {
    return { args }
  },
  template: '<DownloadProgress v-bind="args" />',
})

export const Default = Template.bind({})
Default.args = {
  label: 'Total Slides -',
  selectedSlides: 5,
  totalSlides: 10,
  downloadedSlides: 2,
  isDownloadMode: false,
}

export const DownloadMode = Template.bind({})
DownloadMode.args = {
  label: '',
  selectedSlides: 5,
  totalSlides: 10,
  downloadedSlides: 3,
  isDownloadMode: true,
}

export const Empty = Template.bind({})
Empty.args = {
  label: '',
  selectedSlides: 0,
  totalSlides: 0,
  downloadedSlides: 0,
  isDownloadMode: false,
}

export const InvalidValues = Template.bind({})
InvalidValues.args = {
  label: 'Invalid Progress',
  selectedSlides: -1,
  totalSlides: -5,
  downloadedSlides: -2,
  isDownloadMode: false,
}
