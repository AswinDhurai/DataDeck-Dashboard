import type { Meta, StoryObj } from '@storybook/vue3';
import { IconSizeLabel } from './constants';
import BaseIcon from './index.vue';
import { baseFallBackIcon } from './constants';

const meta: Meta<typeof BaseIcon> = {
  component: BaseIcon,
};

export default meta;
type Story = StoryObj<typeof BaseIcon>;
export const Primary: Story = {
  render: (args) => ({
    components: { BaseIcon },
    setup() {
      return { args };
    },
    template: '<BaseIcon v-bind="args" />',
  }),
  args: {
    iconName: baseFallBackIcon,
    iconSize: IconSizeLabel.Large,
    fallBackIconName: baseFallBackIcon
  },
};
