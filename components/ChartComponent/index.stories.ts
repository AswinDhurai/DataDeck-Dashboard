import ChartComponent from './index.vue'
import type { Meta, StoryObj } from '@storybook/vue3'
import type { EChartsOption } from 'echarts'

const meta: Meta<typeof ChartComponent> = {
  title: 'Components/ChartComponent',
  component: ChartComponent,
  argTypes: {
    chartId: {
      control: 'text',
      defaultValue: 'example-chart',
    },
    options: {
      control: { type: 'object' },
      description: 'ECharts option object',
    },
  },
  decorators: [
    () => ({
      template: '<div style="width: 100%; height: 400px;"><story /></div>',
    }),
  ],
}

export default meta

type Story = StoryObj<typeof ChartComponent>

const baseOptions: EChartsOption = {
  title: {
    text: 'Sample Line Chart',
  },
  tooltip: {},
  xAxis: {
    type: 'category',
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      type: 'line',
      data: [120, 200, 150, 80, 70, 110, 130],
    },
  ],
}

export const WithData: Story = {
  args: {
    chartId: 'line-chart',
    options: baseOptions,
  },
}

export const WithoutData: Story = {
  args: {
    chartId: 'empty-chart',
    options: {
      series: [], // triggers fallback message
    },
  },
}
