import { describe, it, expect, beforeEach } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ProgressBar from './index.vue'
import { ProgressColorValue } from './constants'
import type { VueWrapper } from '@vue/test-utils'

let wrapper: VueWrapper
let outerBarWidth = 200 // default mock width

const resizeMock = () => {
  Object.defineProperty(HTMLElement.prototype, 'getBoundingClientRect', {
    value() {
      return {
        width: outerBarWidth, // mock width
        height: 10,
        top: 0,
        left: 0,
        bottom: 10,
        right: outerBarWidth,
      }
    },
    configurable: true
  })
}

const mountBar = async (props = {}) => {
  wrapper = await mountSuspended(ProgressBar, {
    props: {
      progressValue: 50,
      progressColor: ProgressColorValue.Success,
      ...props
    }
  })
}

const findFillBar = () => wrapper.find('[data-testid="fillBar"]')

const checkFillBarStyle = (width: string) => {
  const fillBar = findFillBar()
  expect(fillBar.exists()).toBe(true)
  expect(fillBar.attributes('style')).toContain(`width: ${width}`)
}

const checkFillBarClass = (color: string) => {
  const fillBar = findFillBar();
  console.log(fillBar.html())
  expect(fillBar.classes()).toContain(`vz:bg-${color}`)
}

describe('ProgressBar Component', () => {
  beforeEach(() => {
    resizeMock()
  })

    it('renders correctly with default props', async () => {
      await mountBar()
      checkFillBarStyle('100px') // 50% of 200px
      checkFillBarClass('success')
    })

    it('renders 100% width when progressValue > 100', async () => {
      await mountBar({ progressValue: 150 })
      checkFillBarStyle('200px') // max width
    })

    it('renders 0% width when progressValue < 0', async () => {
      await mountBar({ progressValue: -20 })
      checkFillBarStyle('0px')
    })

    it('applies error color when invalid progressColor passed', async () => {
      await mountBar({ progressColor: 'invalid' })
      checkFillBarClass('error')
    })

    // Negative test cases
    it('renders with default values when progressValue is a string', async () => {
      await mountBar({ progressValue: 'invalid' })
      await nextTick();
      checkFillBarStyle('0px')
    })

    it('renders with default values when progressValue is null', async () => {
      await mountBar({ progressValue: null })
      checkFillBarStyle('0px')
    })

    // it('renders with error color when progressColor is undefined', async () => {
    //   await mountBar({ progressColor: undefined })
    //   checkFillBarClass('error')
    // })

    it('renders with 0 width when progressValue is a boolean', async () => {
      await mountBar({ progressValue: true })  // or false
      checkFillBarStyle('0px')
    })
  
})
