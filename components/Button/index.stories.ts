import type { Meta, StoryObj } from '@storybook/vue3';
import Button from './index.vue';
import { ButtonActionValue, ButtonTypeValue, ButtonVariantValue, IconButtonSizeValue, isValidIconButtonSize, isValidButtonVariant } from './constants';

const meta: Meta<typeof Button> = {
  component: Button,
};

export default meta;
type Story = StoryObj<typeof Button>;
export const Primary: Story = {
  render: (args) => ({
    components: { Button },
    setup() {
      return { args };
    },
    template: '<Button v-bind="args">Click</Button>',
  }),
  args: {
    buttonType: ButtonTypeValue.Normal,
    iconButtonSize: IconButtonSizeValue.Large,
    buttonVariant: ButtonVariantValue.Primary,
    buttonAction: ButtonActionValue.Click,
    disabled: false
  },
};
