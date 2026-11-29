import { mount } from '@vue/test-utils'
import LoadingIndicator from './index.vue'
import { describe, it, expect } from 'vitest'
import { LoadingStatus } from './types'

const mountComponent = (status: LoadingStatus, slot = '') =>
  mount(LoadingIndicator, {
    props: { status },
    slots: slot ? { default: slot } : undefined,
  })

describe('LoadingIndicator.vue', () => {
  it('displays loading animation and text when status is "loading"', () => {
    const wrapper = mountComponent(LoadingStatus.Loading)
    
    // Ensure the spinning animation exists
    expect(wrapper.find('.vz\\:animate-spin').exists()).toBe(true) // Updated to match the correct class with prefix

    // Ensure loading text is displayed
    expect(wrapper.text()).toContain('Loading ...')
    expect(wrapper.text()).toContain('Please wait')
  })

  it('renders slot content when status is "success"', () => {
    const wrapper = mountComponent(LoadingStatus.Success, '<div class="test-slot">Slot Content</div>')
    
    // Ensure slot content is rendered when status is "success"
    expect(wrapper.find('.test-slot').exists()).toBe(true)
    expect(wrapper.text()).toContain('Slot Content')
  })

  it('hides slot content when status is "loading" or "error"', () => {
    for (const status of [LoadingStatus.Loading, LoadingStatus.Error]) {
      const wrapper = mountComponent(status, '<div class="test-slot">Slot Content</div>')

      // Ensure slot content is hidden for "loading" and "error" statuses
      expect(wrapper.find('.test-slot').exists()).toBe(false)
    }
  })

  it('renders DataLoadError message when status is "error"', () => {
    const wrapper = mountComponent(LoadingStatus.Error)
    expect(wrapper.text()).toContain('An error occurred')
    expect(wrapper.text()).toContain('try again')
  })
})
