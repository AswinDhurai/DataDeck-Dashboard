import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ExportOption from './index.vue'
import { ExportFormat } from './types'

const defaultProps = {
  exportOptions: [
    { label: 'PDF', value: ExportFormat.PDF },
    { label: 'PPT', value: ExportFormat.PPT },
  ],
  selectExportType: ExportFormat.PDF,
}

async function mountComponent(customProps = {}, globalOptions = {}): Promise<any> {
  return await mountSuspended(ExportOption, {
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

async function expectOptionLabels(expectedLabels: string[], props = {}) {
  const wrapper = await mountComponent(props)
  await wrapper.get('[data-testid="export-button"]').trigger('click')
  expectedLabels.forEach((label, i) => {
    expect(getText(wrapper, `export-option-${i}`)).toBe(label)
  })
}

async function expectEmit(eventName: string, value: any, index = 0, props = {}) {
  const wrapper = await mountComponent(props)
  await wrapper.get('[data-testid="export-button"]').trigger('click')
  await wrapper.get(`[data-testid="export-option-${index}"]`).trigger('click')
  expect(wrapper.emitted()[eventName]).toBeTruthy()
  expect(wrapper.emitted()[eventName][0]).toEqual([value])
}

describe('ExportOption Component', () => {
  // Positive Test Cases

  it('renders the "Export" button', async () => {
    await expectText('export-button', 'Export')
  })

  it('dropdown is hidden by default', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })

  it('toggles dropdown visibility on button click', async () => {
    const wrapper = await mountComponent()
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(true)
  })

  it('renders all export options with correct labels', async () => {
    await expectOptionLabels(['PDF', 'PPT'])
  })

  it('emits selected export type when option clicked', async () => {
    await expectEmit('update:selectExportType', ExportFormat.PDF, 0)
  })

  it('allows new export formats via new values in props without internal changes', async () => {
    const extendedOptions = [
      { label: 'PDF', value: ExportFormat.PDF },
      { label: 'PPT', value: ExportFormat.PPT },
      { label: 'DOCX', value: 'docx' as ExportFormat },
    ]
    const wrapper = await mountComponent({
      exportOptions: extendedOptions,
    })
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    extendedOptions.forEach((opt, i) => {
      expect(getText(wrapper, `export-option-${i}`)).toBe(opt.label)
    })
    await wrapper.get('[data-testid="export-option-2"]').trigger('click')
    expect(wrapper.emitted()['update:selectExportType']).toBeTruthy()
    expect(wrapper.emitted()['update:selectExportType'][0]).toEqual(['docx'])
  })

  // Negative Test Cases

  it('handles empty export options gracefully', async () => {
    const wrapper = await mountComponent({ exportOptions: [] })
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.findAll('[data-testid="export-option-"]').length).toBe(0)
  })

  it('handles missing props safely', async () => {
    const wrapper = await mountComponent({
      exportOptions: undefined,
      selectExportType: undefined,
    })
    expect(wrapper.find('[data-testid="export-button"]').exists()).toBe(true)
  })

  it('handles repeated export values', async () => {
    const duplicateOptions = [
      { label: 'PDF', value: ExportFormat.PDF },
      { label: 'PDF Copy', value: ExportFormat.PDF },
    ]
    const wrapper = await mountComponent({ exportOptions: duplicateOptions })
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.findAll('[data-testid^="export-option-"]').length).toBe(2)
  })

  it('emits correct value when selecting second option', async () => {
    await expectEmit('update:selectExportType', ExportFormat.PPT, 1)
  })

  it('dropdown does not throw if button is never clicked', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })

  it('disables the Export button and blocks dropdown when isDisabled is true', async () => {
    const wrapper = await mountComponent({ isDisabled: true })
    const btn = wrapper.get('[data-testid="export-button"]')
    expect(btn.attributes('disabled')).toBeDefined()
    await btn.trigger('click')
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })

  it('closes dropdown when clicking outside', async () => {
    const wrapper = await mountComponent()
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(true)

    document.body.click()
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })

  it('closes dropdown on Escape key press', async () => {
    const wrapper = await mountComponent()
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })

  it('does not open dropdown when exportOptions is empty', async () => {
    const wrapper = await mountComponent({ exportOptions: [] })
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })

  it('supports keyboard Enter and Space selection on menu options', async () => {
    const wrapper = await mountComponent()
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    await wrapper.get('[data-testid="export-option-0"]').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted()['update:selectExportType'][0]).toEqual([ExportFormat.PDF])

    await wrapper.get('[data-testid="export-button"]').trigger('click')
    await wrapper.get('[data-testid="export-option-1"]').trigger('keydown', { key: ' ' })
    expect(wrapper.emitted()['update:selectExportType'][1]).toEqual([ExportFormat.PPT])
  })

  it('closes open dropdown when isDisabled becomes true', async () => {
    const wrapper = await mountComponent({ isDisabled: false })
    await wrapper.get('[data-testid="export-button"]').trigger('click')
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(true)

    await wrapper.setProps({ isDisabled: true })
    expect(wrapper.find('[data-testid="export-dropdown"]').exists()).toBe(false)
  })
})
