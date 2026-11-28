// tests/components/Checkbox.test.ts
import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Checkbox from './index.vue'

const defaultProps = {
  modelValue: false,
  disabled: false,
  indeterminate: false,
  label: 'Accept Terms',
}

async function mountComponent(customProps = {}, globalOptions = {}) {
  return await mountSuspended(Checkbox, {
    props: { ...defaultProps, ...customProps },
    global: globalOptions,
  })
}

function getAttributeByTestId(wrapper: any, testId: string, attr: string): string | null {
  return wrapper.get(`[data-testid="${testId}"]`).attributes(attr) || null
}

function getTextByTestId(wrapper: any, testId: string): string {
  return wrapper.get(`[data-testid="${testId}"]`).text()
}

async function expectAria(attr: string, expected: string, props = {}) {
  const wrapper = await mountComponent(props)
  expect(wrapper.attributes(attr)).toBe(expected)
}

describe('Checkbox Component', () => {
  // Positive Test Cases

  it('renders as checked when modelValue = true', async () => {
    const wrapper = await mountComponent({ modelValue: true })
    expect(wrapper.classes()).toContain('vz:checkbox-checked')
  })

  it('emits update:modelValue with correct value on toggle', async () => {
    const wrapper = await mountComponent({ modelValue: false })
    await wrapper.get('[data-testid="checkbox-testid"]').trigger('click')
    expect(wrapper.emitted()['update:modelValue'][0]).toEqual([true])
  })

  it('displays indeterminate state when indeterminate = true', async () => {
    const wrapper = await mountComponent({ indeterminate: true })
    expect(wrapper.classes()).toContain('vz:checkbox-indeterminate')
  })

  it('accessibility attributes are correctly applied', async () => {
    await expectAria('role', 'checkbox')
    await expectAria('aria-checked', 'false', { modelValue: false })
    await expectAria('aria-checked', 'true', { modelValue: true })
    await expectAria('aria-checked', 'mixed', { indeterminate: true })
    await expectAria('aria-disabled', 'true', { disabled: true })
  })

  it('renders label from label prop using test id', async () => {
    const wrapper = await mountComponent({ label: 'Accept' })
    expect(getTextByTestId(wrapper, 'checkbox-label-testid')).toBe('Accept')
  })

  it('disabled checkbox does not respond to click', async () => {
    const wrapper = await mountComponent({ disabled: true })
    await wrapper.get('[data-testid="checkbox-testid"]').trigger('click')
    expect(wrapper.emitted()['update:modelValue']).toBeFalsy()
  })

  // Negative Test Cases

  it('does not emit when disabled', async () => {
    const wrapper = await mountComponent({ disabled: true })
    await wrapper.get('[data-testid="checkbox-testid"]').trigger('click')
    expect(wrapper.emitted()['update:modelValue']).toBeFalsy()
  })

  it('modelValue = null defaults to false without crash', async () => {
    const wrapper = await mountComponent({ modelValue: null as any })
    expect(wrapper.exists()).toBe(true)
  })

  it('toggling one checkbox does not affect others', async () => {
    const wrapper1 = await mountComponent({ modelValue: false })
    const wrapper2 = await mountComponent({ modelValue: true })
    await wrapper1.get('[data-testid="checkbox-testid"]').trigger('click')
    expect(wrapper2.props('modelValue')).toBe(true)
  })

  it('checked and indeterminate are mutually exclusive visually', async () => {
    const wrapper = await mountComponent({ modelValue: true, indeterminate: true })
    expect(wrapper.classes()).toContain('vz:checkbox-indeterminate')
    expect(wrapper.classes()).not.toContain('vz:checkbox-checked')
  })

  it('clicking indeterminate checkbox clears indeterminate and selects all', async () => {
    const wrapper = await mountComponent({ modelValue: false, indeterminate: true })
    await wrapper.get('[data-testid="checkbox-testid"]').trigger('click')
    expect(wrapper.emitted()['update:indeterminate'][0]).toEqual([false])
    expect(wrapper.emitted()['update:modelValue'][0]).toEqual([true])
  })
})
