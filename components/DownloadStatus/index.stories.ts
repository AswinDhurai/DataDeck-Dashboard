import DownloadStatus from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'
import { DownloadStatusState } from './types'

export default {
  title: 'Components/DownloadStatus',
  component: DownloadStatus,
  argTypes: {
    status: {
      control: { type: 'select' },
      options: [
        DownloadStatusState.DOWNLOADING,
        DownloadStatusState.COMPLETED,
        DownloadStatusState.FAILED,
        'unknown',
        '',
      ],
      description: 'The current download status',
      defaultValue: DownloadStatusState.DOWNLOADING,
    },
  },
} as Meta<typeof DownloadStatus>

const Template: StoryFn<typeof DownloadStatus> = (args) => ({
  components: { DownloadStatus },
  setup() {
    return { args }
  },
  template: `<DownloadStatus v-bind="args" />`,
})

export const Downloading = Template.bind({})
Downloading.args = {
  status: DownloadStatusState.DOWNLOADING,
}

export const Completed = Template.bind({})
Completed.args = {
  status: DownloadStatusState.COMPLETED,
}

export const Failed = Template.bind({})
Failed.args = {
  status: DownloadStatusState.FAILED,
}

export const Unknown = Template.bind({})
Unknown.args = {
  status: DownloadStatusState.DOWNLOADING,
}

export const EmptyString = Template.bind({})
EmptyString.args = {
  status: DownloadStatusState.DOWNLOADING,
}
