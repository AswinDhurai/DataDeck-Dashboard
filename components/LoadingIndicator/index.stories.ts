import type { Meta, StoryFn } from '@storybook/vue3'; // Corrected import
import LoadingIndicator from './index.vue';
import { LoadingStatus } from './types';

export default {
  title: 'Components/LoadingIndicator',
  component: LoadingIndicator,
  argTypes: {
    status: {
      control: {
        type: 'radio',
        options: [LoadingStatus.Loading, LoadingStatus.Error, LoadingStatus.Success],
      },
      description: 'The current loading status of the component.',
    },
  },
} as Meta<typeof LoadingIndicator>;

const Template: StoryFn<typeof LoadingIndicator> = (args) => ({
  components: { LoadingIndicator },
  setup() {
    return { args };
  },
  template: '<LoadingIndicator v-bind="args" />',
});

export const Loading = Template.bind({});
Loading.args = {
  status: LoadingStatus.Loading,
};

export const Error = Template.bind({});
Error.args = {
  status: LoadingStatus.Error,
};

export const Success = Template.bind({});
Success.args = {
  status: LoadingStatus.Success,
};
