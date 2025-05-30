import type { Meta, StoryFn } from '@storybook/vue3'
import Slide from './index.vue'

const meta: Meta<typeof Slide> = {
  title: 'Components/Slide',
  component: Slide,
  tags: ['autodocs'],
  argTypes: {},
}

export default meta

const Template: StoryFn<typeof Slide> = (args) => ({
  components: { Slide },
  setup() {
    return { args }
  },
  template: `
    <Slide v-bind="args">
      <div style="color: white; font-size: 2rem; display: flex; align-items: center; justify-content: center; height: 100%;">
        This is a Slide
      </div>
    </Slide>
  `,
})

export const Default = Template.bind({})
Default.args = {}

Default.parameters = {
  docs: {
    description: {
      story: 'A full-screen slide container with flex column layout and slot support.',
    },
  },
}
