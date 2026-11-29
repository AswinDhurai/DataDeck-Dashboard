import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DefaultLayout from './default.vue'

describe('Default Layout', () => {
  it('renders header, brand mark, dashboard title, preview button, slot, and footer', async () => {
    const wrapper = await mountSuspended(DefaultLayout, {
      slots: {
        default: '<div data-testid="layout-slot">Dashboard Content</div>',
      },
    })

    expect(wrapper.find('[data-testid="brand-mark"]').exists()).toBe(true)
    expect(wrapper.find('svg[aria-label="DataDeck Logo"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('DataDeck')
    expect(wrapper.text()).toContain('Dashboard')
    expect(wrapper.text()).toContain('Slideshow')
    expect(wrapper.find('[data-testid="layout-slot"]').text()).toBe('Dashboard Content')
    expect(wrapper.text()).toContain('© 2026 DataDeck. All rights reserved.')
    expect(wrapper.text().toLowerCase()).not.toContain('formcept')
    expect(wrapper.text().toLowerCase()).not.toContain('mecbot')
  })
})
