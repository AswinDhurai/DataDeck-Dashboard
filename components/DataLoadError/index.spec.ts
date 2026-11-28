import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DataLoadError from './index.vue'

describe('DataLoadError.vue', () => {
  it('displays a custom error message', () => {
    const wrapper = mount(DataLoadError, {
      props: { message: 'Custom error occurred' }
    })
    expect(wrapper.text().trim()).toContain('Custom error occurred')
  })

  it('renders default error message when message prop is omitted', () => {
    const wrapper = mount(DataLoadError)
    expect(wrapper.text()).toContain('An error occurred,')
    expect(wrapper.text()).toContain('try again')
  })

  it('emits retry event on link click', async () => {
    const wrapper = mount(DataLoadError)
    await wrapper.find('a').trigger('click')
    expect(wrapper.emitted('retry')).toBeTruthy()
  })
})
