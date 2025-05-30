import type { Meta, StoryFn } from '@storybook/vue3'
import PPT from './index.vue'
import type { Props } from './types'

const meta: Meta<typeof PPT> = {
  title: 'Components/PPT',
  component: PPT,
  tags: ['autodocs'],
  argTypes: {
    revealConfig: {
      control: 'object',
      description: 'Reveal.js configuration object',
    },
  },
}
export default meta

const Template: StoryFn<typeof PPT> = (args: Props) => ({
  components: { PPT },
  setup() {
    return { args }
  },
  // Key fix: place <section> inside default slot as Reveal expects
  template: `
    <PPT v-bind="args">
      <section>
        <h2>Slide 1</h2>
        <p>This is the first slide</p>
      </section>
      <section>
        <h2>Slide 2</h2>
        <p>This is the second slide</p>
      </section>
    </PPT>
  `,
})

export const Default = Template.bind({})
Default.args = {
  revealConfig: {},
}

export const WithCustomConfig = Template.bind({})
WithCustomConfig.args = {
  revealConfig: {
    controls: false,
    slideNumber: true,
    transition: 'zoom',
    backgroundTransition: 'fade',
  },
}
