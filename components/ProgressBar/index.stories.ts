import type { Meta, StoryObj } from '@storybook/vue3';
import { ProgressColorValue } from './constants';
import ProgressBar from './index.vue';

const meta: Meta<typeof ProgressBar> = {
  component: ProgressBar,
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;
export const Primary: Story = {
  render: (args) => ({
    components: { ProgressBar },
    setup() {
      return { args };
    },
    template: '<ProgressBar v-bind="args" />',
  }),
  args: {
    progressColor: ProgressColorValue.Success,
    progressValue: 50
  },
};
