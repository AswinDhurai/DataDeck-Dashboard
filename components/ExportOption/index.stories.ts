import ExportOption from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'
import type { ExportOption as ExportOptionType } from './types'
import { ExportFormat } from './types'

const exampleOptions: ExportOptionType[] = [
  { label: 'PDF', value: ExportFormat.PDF },
  { label: 'PPT', value: ExportFormat.PPT },
]

export default {
  title: 'Components/ExportOption',
  component: ExportOption,
  argTypes: {
    exportOptions: {
      control: 'object',
      description: 'List of available export options',
    },
    selectExportType: {
      control: 'text',
      description: 'Currently selected export format',
    },
  },
} satisfies Meta<typeof ExportOption>

const Template: StoryFn<typeof ExportOption> = (args) => ({
  components: { ExportOption },
  setup() {
    const selectedFormat = ref<ExportFormat>(args.selectExportType)
    const handleUpdate = (value: ExportFormat) => {
      selectedFormat.value = value
    }

    return { args, selectedFormat, handleUpdate }
  },
  template: `
    <div style="padding: 2rem">
      <ExportOption
        v-bind="args"
        :selectExportType="selectedFormat"
        @update:selectExportType="handleUpdate"
      />
    </div>
  `,
})

export const Default = Template.bind({})
Default.args = {
  exportOptions: exampleOptions,
  selectExportType: ExportFormat.PDF,
}
