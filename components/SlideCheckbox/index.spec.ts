import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SlideCheckbox from './index.vue'
import type { EChartsOption } from 'echarts'

const validOptions: EChartsOption = {
  xAxis: {
    type: 'category',
    data: ['A', 'B', 'C']
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      type: 'bar',
      data: [1, 2, 3]
    }
  ]
}

const defaultProps = {
  chartId: 'chart-test-id',
  options: validOptions,
  checked: false,
  disabled: false
}

async function mountComponent(customProps = {}, globalOptions = {}) {
  return await mountSuspended(SlideCheckbox, {
    props: { ...defaultProps, ...customProps },
    global: globalOptions
  })
}

function getByTestId(wrapper: any, testId: string) {
  return wrapper.get(`[data-testid="${testId}"]`)
}

function getTextByTestId(wrapper: any, testId: string): string {
  return getByTestId(wrapper, testId).text()
}

describe('SlideCheckbox Component', () => {
  // Positive Test Cases

  it('renders checkbox and chart correctly', async () => {
    const wrapper = await mountComponent()
    expect(getByTestId(wrapper, 'checkbox-testid').exists()).toBe(true)
    expect(getByTestId(wrapper, 'chart-testid').exists()).toBe(true)
  })

  it('emits update:checked when checkbox clicked', async () => {
    const wrapper = await mountComponent({ checked: false })
    await getByTestId(wrapper, 'checkbox-testid').trigger('click')
    expect(wrapper.emitted()['update:checked'][0]).toEqual([true])
  })

  it('honors initial checked prop', async () => {
    const wrapper = await mountComponent({ checked: true })
    expect(wrapper.props('checked')).toBe(true)
  })

  it('shows fallback when options.series is empty', async () => {
    const wrapper = await mountComponent({ options: { series: [] } })
    expect(getTextByTestId(wrapper, 'chart-fallback')).toBe('No Data Available')
  })

  it('shows fallback when options is null', async () => {
    const wrapper = await mountComponent({ options: null })
    expect(getTextByTestId(wrapper, 'chart-fallback')).toBe('No Data Available')
  })

  // Negative Test Cases

  it('does not emit update:checked when disabled', async () => {
    const wrapper = await mountComponent({ disabled: true })
    await getByTestId(wrapper, 'checkbox-testid').trigger('click')
    expect(wrapper.emitted()['update:checked']).toBeFalsy()
  })

  it('renders fallback when chartId is empty', async () => {
    const wrapper = await mountComponent({ chartId: '' })
    expect(getTextByTestId(wrapper, 'chart-fallback')).toBe('No Data Available')
  })

  it('renders fallback for invalid chartId format', async () => {
    const wrapper = await mountComponent({ chartId: 'invalid chart id!' })
    expect(getTextByTestId(wrapper, 'chart-fallback')).toBe('No Data Available')
  })

  it('renders fallback when series lacks valid data', async () => {
    const wrapper = await mountComponent({ options: { series: [{ foo: 'bar' }] } })
    expect(getTextByTestId(wrapper, 'chart-fallback')).toBe('No Data Available')
  })

  it('isolated checkboxes do not affect each other', async () => {
    const wrapper1 = await mountComponent({ checked: false })
    const wrapper2 = await mountComponent({ checked: true })
    await getByTestId(wrapper1, 'checkbox-testid').trigger('click')
    expect(wrapper2.props('checked')).toBe(true)
  })

  it('toggles checked state when clicking the card overlay layer', async () => {
    const wrapper = await mountComponent({ checked: false })
    const overlay = wrapper.find('.vz\\:inset-0')
    await overlay.trigger('click')
    expect(wrapper.emitted()['update:checked']).toEqual([[true]])
  })

  it('does not toggle via overlay when disabled and applies checked border class', async () => {
    const disabledWrapper = await mountComponent({ checked: false, disabled: true })
    await disabledWrapper.find('.vz\\:inset-0').trigger('click')
    expect(disabledWrapper.emitted()['update:checked']).toBeFalsy()

    const checkedWrapper = await mountComponent({ checked: true })
    expect(checkedWrapper.get('[role="checkbox"]').attributes('aria-checked')).toBe('true')
    expect(checkedWrapper.get('[role="checkbox"]').classes()).toContain('vz:border-border-hover')
  })

  it('supports keyboard Space and Enter toggling unless disabled', async () => {
    const wrapper = await mountComponent({ checked: false, disabled: false })
    const box = wrapper.get('[role="checkbox"]')
    await box.trigger('keydown', { key: ' ' })
    await box.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted()['update:checked']).toEqual([[true], [true]])

    const disabledWrapper = await mountComponent({ checked: false, disabled: true })
    await disabledWrapper.get('[role="checkbox"]').trigger('keydown', { key: ' ' })
    expect(disabledWrapper.emitted()['update:checked']).toBeFalsy()
  })
})
