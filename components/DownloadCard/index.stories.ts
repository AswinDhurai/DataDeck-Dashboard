import DownloadCard from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'
import { Status } from './types'

export default {
  title: 'Components/DownloadCard',
  component: DownloadCard,
  argTypes: {
    status: {
      control: 'select',
      options: Object.values(Status), // use enum values
    },
    title: {
      control: 'text',
    },
    onRetry: { action: 'retry' },
    onCancel: { action: 'cancel' },
  },
} as Meta<typeof DownloadCard>

// Stub Button to show icons based on slot content
const IconButton = {
  props: ['buttonType', 'buttonVariant', 'buttonAction'],
  template: `
    <button
      :data-testid="$attrs['data-testid']"
      :type="buttonAction"
      :class="['mock-icon-button']"
    >
      <span v-if="$slots.default">
        <template v-if="$slots.default()[0].children === 'mdi:replay'">🔁</template>
        <template v-else-if="$slots.default()[0].children === 'mdi:close'">❌</template>
        <template v-else>{{ $slots.default()[0].children }}</template>
      </span>
    </button>
  `,
}

const Template: StoryFn<typeof DownloadCard> = (args) => ({
  components: {
    DownloadCard,
    Button: IconButton, // Use the icon-enhanced stub
  },
  setup() {
    return { args }
  },
  template: '<DownloadCard v-bind="args" @retry="args.onRetry" @cancel="args.onCancel" />',
})

export const Downloading = Template.bind({})
Downloading.args = {
  title: 'Downloading Slides',
  status:  Status.Downloading,
}

export const Completed = Template.bind({})
Completed.args = {
  title: 'Download Complete',
  status: Status.Completed,
}

export const Failed = Template.bind({})
Failed.args = {
  title: 'Download Failed',
  status: Status.Failed,
}
