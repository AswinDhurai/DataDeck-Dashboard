import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Slide from './index.vue'

async function mountComponent(slottedContent = '', globalOptions = {}) {
  return await mountSuspended(Slide, {
    slots: { default: slottedContent },
    global: globalOptions,
  })
}

function getSection(wrapper: any) {
  return wrapper.find('section')
}

function getInnerDiv(wrapper: any) {
  return wrapper.find('div')
}

describe('Slide Component', () => {
  // Positive Test Cases
  it('renders correctly with no slot content', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.exists()).toBe(true)
    expect(getSection(wrapper).exists()).toBe(true)
    expect(getInnerDiv(wrapper).exists()).toBe(true)
  })

  it('renders slot content correctly', async () => {
    const wrapper = await mountComponent('<p data-testid="slot-content">Hello Slide</p>')
    const slot = wrapper.find('[data-testid="slot-content"]')
    expect(slot.exists()).toBe(true)
    expect(slot.text()).toBe('Hello Slide')
  })

  it('has full-screen section styling classes', async () => {
    const section = getSection(await mountComponent())
    expect(section.classes()).toEqual(expect.arrayContaining(['vz:w-screen', 'vz:h-screen']))
  })

  it('has flex column layout in inner div', async () => {
    const div = getInnerDiv(await mountComponent())
    expect(div.classes()).toEqual(expect.arrayContaining(['vz:flex', 'vz:flex-col', 'vz:w-full', 'vz:h-full']))
  })

  // Negative Test Cases
  it('does not render unexpected extra sections or divs', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.findAll('section')).toHaveLength(1)
    expect(wrapper.findAll('div')).toHaveLength(1)
  })

  it('renders empty when slot content is null', async () => {
    const div = getInnerDiv(await mountComponent(null as unknown as string))
    expect(div.text()).toBe('')
  })

  it('renders empty when slot content is an empty string', async () => {
    const div = getInnerDiv(await mountComponent(''))
    expect(div.text()).toBe('')
  })
})
