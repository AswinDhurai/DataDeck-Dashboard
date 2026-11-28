import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DefaultLayout from './default.vue'

describe('Default Layout', () => {
  it('renders header, logo, dashboard title, preview button, slot, and footer', async () => {
    const wrapper = await mountSuspended(DefaultLayout, {
      slots: {
        default: '<div data-testid="layout-slot">Dashboard Content</div>',
      },
    })

    expect(wrapper.find('img[alt="FC LOGO"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('DASHBOARD')
    expect(wrapper.text()).toContain('Preview')
    expect(wrapper.find('[data-testid="layout-slot"]').text()).toBe('Dashboard Content')
    expect(wrapper.text()).toContain('Formcept Technologies Pvt. Ltd.')
  })
})
