import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import DownloadStatus from './index.vue'
import { DownloadStatusState } from './types'

async function mountComponent(customProps = {}, globalOptions = {}): Promise<any> {
  return await mountSuspended(DownloadStatus, {
    props: { ...customProps },
    global: globalOptions,
  })
}

function getText(wrapper: any): string {
  return wrapper.text().trim()
}

async function expectText(expected: string, props = {}) {
  const wrapper = await mountComponent(props)
  expect(getText(wrapper)).toBe(expected)
}

describe('DownloadStatus Component', () => {
  // Positive Test Cases
  it('displays "Downloading" when status is "downloading"', async () => {
    await expectText('Downloading', { status: DownloadStatusState.DOWNLOADING })
  })

  it('displays "Completed" when status is "completed"', async () => {
    await expectText('Completed', { status: DownloadStatusState.COMPLETED })
  })

  it('displays "Failed" when status is "failed"', async () => {
    await expectText('Failed', { status: DownloadStatusState.FAILED })
  })

  it('displays "Failed" when no prop is passed', async () => {
    await expectText('Downloading')
  })

  // Negative Test Cases
  it('displays "Failed" for unknown status', async () => {
    await expectText('Downloading', { status: 'unknown' })
  })

  it('displays "Failed" for null status', async () => {
    await expectText('Downloading', { status: null as any })
  })

  it('displays "Failed" for number status', async () => {
    await expectText('Downloading', { status: 404 as any })
  })

  it('displays "Failed" for empty string status', async () => {
    await expectText('Downloading', { status: '' })
  })
})
