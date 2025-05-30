import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DownloadProgress from './index.vue'

describe('DownloadProgress Component - Positive Cases', () => {
  const mountComponent = async (props: any) =>
    await mountSuspended(DownloadProgress, { props })

  it('renders properly with valid props and label', async () => {
    const wrapper = await mountComponent({
      totalSlides: 10,
      selectedSlides: 5,
      downloadedSlides: 2,
      isDownloadMode: true,
      label: 'Progress',
    })

    expect(wrapper.exists()).toBe(true)
    const progressLabel = wrapper.get('[data-testid="download-progress-label"]')
    expect(progressLabel.text()).toContain('Progress')
  })

  it('renders without label prop gracefully', async () => {
    const wrapper = await mountComponent({
      totalSlides: 8,
      selectedSlides: 4,
      downloadedSlides: 3,
      isDownloadMode: false,
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.find('[data-testid="download-progress-label"]').exists()).toBe(false)
  })

  it('handles zero values correctly', async () => {
    const wrapper = await mountComponent({
      totalSlides: 0,
      selectedSlides: 0,
      downloadedSlides: 0,
      isDownloadMode: true,
      label: 'Zero Progress',
    })

    expect(wrapper.exists()).toBe(true)
    const label = wrapper.get('[data-testid="download-progress-label"]')
    expect(label.text()).toContain('Zero Progress')
  })

  it('updates correctly when props change', async () => {
    const wrapper = await mountComponent({
      totalSlides: 10,
      selectedSlides: 5,
      downloadedSlides: 2,
      isDownloadMode: true,
      label: 'Progress',
    })

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.get('[data-testid="download-progress-label"]').text()).toContain('Progress')

    // Update props
    await wrapper.setProps({
      selectedSlides: 7,
      downloadedSlides: 5,
      label: 'Updated Progress',
    })

    expect(wrapper.get('[data-testid="download-progress-label"]').text()).toContain('Updated Progress')
  })
})
