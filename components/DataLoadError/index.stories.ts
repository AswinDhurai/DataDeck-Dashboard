import type { Meta, StoryObj } from '@storybook/vue3'
import DataLoadError from './index.vue'

const meta: Meta<typeof DataLoadError> = {
  title: 'Components/DataLoadError',
  component: DataLoadError,
  argTypes: {
    message: { control: 'text' },
  },
}

export default meta

type Story = StoryObj<typeof DataLoadError>



// Story with retry functionality
export const WithRetry: Story = {
  args: {
    message: 'An error occured,',
  },
  play: async ({ canvasElement }) => {
    const retryButton = canvasElement.querySelector('a')
    retryButton?.click()
  },
}
