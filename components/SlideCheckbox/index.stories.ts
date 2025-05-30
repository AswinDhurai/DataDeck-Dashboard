import SlideCheckbox from './index.vue'
import type { Meta, StoryFn } from '@storybook/vue3'
import type { EChartsOption } from 'echarts'

const defaultOptions: EChartsOption = {
  xAxis: {
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      type: 'bar',
      data: [120, 200, 150, 80, 70],
    },
  ],
}

const meta: Meta<typeof SlideCheckbox> = {
  title: 'Components/SlideCheckbox',
  component: SlideCheckbox,
  argTypes: {
    chartId: { control: 'text' },
    checked: { control: 'boolean' },
    options: { control: 'object' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Renders a checkbox with a chart preview using ECharts.',
      },
    },
  },
}

export default meta

const Template: StoryFn<typeof SlideCheckbox> = (args) => ({
  components: { SlideCheckbox },
  setup: () => ({ args }),
  template: `
    <div style="width: 600px; height: 400px; padding: 1rem; border: 1px solid #ccc;">
      <SlideCheckbox v-bind="args" />
    </div>
  `,
})

export const Default = Template.bind({})
Default.args = {
  chartId: 'slide-chart-1',
  options: defaultOptions,
  checked: false,
}
Default.parameters = {
  docs: {
    description: {
      story: 'A basic slide checkbox with a bar chart.',
    },
  },
}

export const InitiallyChecked = Template.bind({})
InitiallyChecked.args = {
  chartId: 'slide-chart-checked',
  options: defaultOptions,
  checked: true,
}
InitiallyChecked.parameters = {
  docs: {
    description: {
      story: 'The checkbox is initially checked.',
    },
  },
}

export const NoData = Template.bind({})
NoData.args = {
  chartId: 'slide-chart-empty',
  options: null,
  checked: false,
}
NoData.parameters = {
  docs: {
    description: {
      story: 'No chart data provided. The component should handle null safely.',
    },
  },
}

export const EmptySeries = Template.bind({})
EmptySeries.args = {
  chartId: 'slide-chart-nodata',
  options: {
    xAxis: { type: 'category', data: [] },
    yAxis: { type: 'value' },
    series: [],
  },
  checked: false,
}
EmptySeries.parameters = {
  docs: {
    description: {
      story: 'Chart with empty data arrays.',
    },
  },
}
