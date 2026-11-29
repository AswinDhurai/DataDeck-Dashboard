import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DownloadCard from './index.vue'
import { Status } from './types'

const stubs = {
  Button: {
    props: ['buttonType', 'buttonVariant', 'buttonAction'],
    template: `<button :data-testid="$attrs['data-testid']"><slot /></button>`
  },
  DownloadStatus: {
    template: `<div data-testid="download-status"></div>`,
    emits: ['update:status'],
  },
  DownloadProgress: { template: `<div data-testid="download-progress"></div>` },
  ProgressBar: { template: `<div data-testid="progress-bar"></div>` }
}


const defaultProps = { title: 'Download Slides', status: Status.Downloading }

async function mountComponent(props = {}) {
  return await mountSuspended(DownloadCard, {
    props: { ...defaultProps, ...props },
    global: { stubs },
  })
}

async function getWrapperAndWaitForStatus(status = '') {
  const wrapper = await mountComponent({ status })
  await wrapper.vm.$nextTick()
  return wrapper
}

async function triggerClick(wrapper: any, testId: string) {
  const el = wrapper.get(`[data-testid="${testId}"]`)
  await el.trigger('click')
  return el
}

describe('DownloadCard', () => {
  // Positive Test Cases
  
  it('renders title', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.get('[data-testid="download-title"]').text()).toBe(defaultProps.title)
  })

  it('renders DownloadProgress and ProgressBar', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.find('[data-testid="download-progress"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="progress-bar"]').exists()).toBe(true)
  })

  it('always shows cancel icon and emits cancel event', async () => {
    const wrapper = await mountComponent()
    await triggerClick(wrapper, 'cancel-icon')
    expect(wrapper.emitted('cancel')).toBeTruthy()
  })

  it('does not show retry icon by default', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.find('[data-testid="retry-icon"]').exists()).toBe(false)
  })

  it('shows retry icon when status is failed', async () => {
    const wrapper = await getWrapperAndWaitForStatus(Status.Failed)
    console.log(wrapper.html())
    expect(wrapper.find('[data-testid="retry-icon"]').exists()).toBe(true)
  })

  it('emits retry event when retry icon is clicked', async () => {
    const wrapper = await getWrapperAndWaitForStatus(Status.Failed)
    await triggerClick(wrapper, 'retry-icon')
    expect(wrapper.emitted('retry')).toBeTruthy()
  })

  it('passes error color to ProgressBar when failed and hides retry when completed', async () => {
    const failedWrapper = await getWrapperAndWaitForStatus(Status.Failed)
    expect(failedWrapper.get('[data-testid="fillBar"]').classes()).toContain('vz:bg-error')

    const completedWrapper = await getWrapperAndWaitForStatus(Status.Completed)
    expect(completedWrapper.find('[data-testid="retry-icon"]').exists()).toBe(false)
  })
})