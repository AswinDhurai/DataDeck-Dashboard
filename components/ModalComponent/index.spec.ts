import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ModalComponent from './index.vue'

const defaultProps = {
  title: 'Are you sure?',
  subtitle: 'Deletes Permanently',
}

async function mountComponent(customProps = {}, globalOptions = {}): Promise<any> {
  return await mountSuspended(ModalComponent, {
    props: { ...defaultProps, ...customProps },
    global: globalOptions,
  })
}

function getText(wrapper: any, testId: string): string {
  return wrapper.get(`[data-testid="${testId}"]`).text()
}

async function expectText(testId: string, expected: string, props = {}) {
  const wrapper = await mountComponent(props)
  expect(getText(wrapper, testId)).toBe(expected)
}

async function expectEmit(eventName: string, testId: string, props = {}) {
  const wrapper = await mountComponent(props)
  await wrapper.get(`[data-testid="${testId}"]`).trigger('click')
  const events = wrapper.emitted()[eventName]
  expect(events).toBeTruthy()
  expect(events.length).toBe(1)
}

describe('ModalComponent', () => {
  it('renders title and subtitle correctly', async () => {
    await expectText('modal-title', 'Are you sure?', {
      title: 'Are you sure?',
    })
    await expectText('modal-subtitle', 'Deletes Permanently.', {
      subtitle: 'Deletes Permanently.',
    })
  })

  it('emits "confirm" when confirm button is clicked', async () => {
    await expectEmit('confirm', 'confirm-button')
  })

  it('emits "cancel" when cancel button is clicked', async () => {
    await expectEmit('cancel', 'cancel-button')
  })

  it('does not emit anything if no buttons are clicked', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.emitted().confirm).toBeUndefined()
    expect(wrapper.emitted().cancel).toBeUndefined()
  })

  it('uses default fallback values if props are empty', async () => {
    await expectText('modal-title', 'Are you sure?', {
      title: '',
    })
    await expectText('modal-subtitle', 'Deletes Permanently.', {
      subtitle: '',
    })
  })

  it('uses default fallback values if props are missing/null', async () => {
    const wrapper = await mountComponent({
      title: undefined,
      subtitle: null,
    })
    expect(getText(wrapper, 'modal-title')).toBe('Are you sure?')
    expect(getText(wrapper, 'modal-subtitle')).toBe('Deletes Permanently.')
  })

  it('applies secondary and primary button variants to action buttons', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.get('[data-testid="cancel-button"]').classes()).toContain('vz:btn-secondary')
    expect(wrapper.get('[data-testid="confirm-button"]').classes()).toContain('vz:btn-primary')
  })
})
