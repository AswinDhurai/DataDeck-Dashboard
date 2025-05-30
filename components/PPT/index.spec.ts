import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { Mock } from 'vitest'
import type { MockInstance } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import PPT from './index.vue'
import Reveal from 'reveal.js'
import type { Props } from './types'

const defaultRevealDefaults = {
  controlsLayout: 'edges' as const,
  keyboard: true,
  mouseWheel: true,
  width: '100%',
  height: '100%',
  margin: 0,
  disableLayout: true,
}

let initializeSpy: MockInstance<(options?: Reveal.Options) => Promise<Reveal.Api>>
let dispatchSpy: Mock<(event: Event) => boolean>
let addEventListenerSpy: ReturnType<typeof vi.spyOn>
const mockRevealApi = {} as Reveal.Api

function createPPTWrapper(props: Partial<Props> = {}) {
  return mountSuspended(PPT, { props })
}

function spyRevealAndWindow() {
  initializeSpy = vi.spyOn(Reveal, 'initialize').mockImplementation(() => Promise.resolve(mockRevealApi))
  dispatchSpy = vi.spyOn(window, 'dispatchEvent').mockImplementation(() => true) as Mock<(event: Event) => boolean>
}

function expectRevealCalledWith(expected: Partial<Reveal.Options>) {
  expect(initializeSpy).toHaveBeenCalledWith(expect.objectContaining(expected))
}

beforeEach(() => spyRevealAndWindow())
afterEach(() => vi.restoreAllMocks())

// === Tests ===

describe('PPT Component — revealConfig prop', () => {
  // === Positive Tests ===

  it('initializes Reveal with full revealConfig', async () => {
    const revealConfig: Props['revealConfig'] = {
      controls: false,
      slideNumber: true,
      keyboard: false,
      transition: 'zoom',
      backgroundTransition: 'fade',
    }

    await createPPTWrapper({ revealConfig })
    expectRevealCalledWith(revealConfig!)
  })

  it('initializes with partial revealConfig values', async () => {
    const revealConfig = { controlsLayout: 'edges' as const, width: 1024 }
    await createPPTWrapper({ revealConfig })
    expectRevealCalledWith(revealConfig)
  })

  it('uses default settings when revealConfig is not passed', async () => {
    await createPPTWrapper()
    expectRevealCalledWith(defaultRevealDefaults)
  })

  it('merges internal defaults with provided revealConfig', async () => {
    const revealConfig = { margin: 0.1, keyboard: false }
    await createPPTWrapper({ revealConfig })

    expectRevealCalledWith({
      ...defaultRevealDefaults,
      margin: 0.1,
      keyboard: false,
    })
  })

  // === Negative Tests ===

  it('initializes safely with undefined revealConfig', async () => {
    await expect(createPPTWrapper({ revealConfig: undefined })).resolves.toBeDefined()
    expect(initializeSpy).toHaveBeenCalled()
  })

  it('initializes with empty revealConfig object', async () => {
    await createPPTWrapper({ revealConfig: {} })
    expectRevealCalledWith(defaultRevealDefaults)
  })

  it('handles null revealConfig without crashing', async () => {
    await expect(createPPTWrapper({ revealConfig: null as any })).resolves.toBeDefined()
    expect(initializeSpy).toHaveBeenCalled()
  })
})
