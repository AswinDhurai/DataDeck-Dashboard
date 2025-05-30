import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import BaseIcon from './index.vue';
import { isValidIconNameFormat, validateIconName, MAX_ICON_NAME_LENGTH } from './utils';
import type { VueWrapper } from '@vue/test-utils';
import { IconSizeLabel, IconSizeValue, baseFallBackIcon } from './constants';
import { nextTick } from 'vue';

let component: VueWrapper;

beforeEach(async () => {
  component = await mountSuspended(BaseIcon, {
    props: {
      iconName: 'default',
      iconSize: IconSizeLabel.Large,
      fallBackIconName: ''
    }
  });
});

const commonNegativeTest = async (input: any, resultForName: any, resultForSize: any) => {
  await component.setProps({ iconSize: input, iconName: input });
  const icon = component.get('[data-testid="base-icon"]');
  expect(icon.classes().some(cls => cls.includes(baseFallBackIcon))).toBe(resultForName);
  expect(icon.element.style.fontSize).toBe(resultForSize);
}

describe('Component Test', () => {
  it("renders with default prop value", async () => {
    const icon = component.get('[data-testid="base-icon"]');
    expect(icon.exists()).toBe(true);
    expect(icon.classes().some(cls => cls.includes(baseFallBackIcon))).toBe(true);
  });

  it("when invalid icon name given, but the format is right", async () => {
    await component.setProps({ iconName: "ph:abcd" });
    const icon = component.get('[data-testid="base-icon"]');
    expect(icon.classes().some(cls => cls.includes(baseFallBackIcon))).toBe(true);
  });

  it("When default is given, it should render", async () => {
    await component.setProps({ fallBackIconName: "defaultFileIcon" });
    await nextTick();
    const icon = component.get('[data-testid="base-icon"]');
    expect(icon.classes().some(cls => cls.includes("i-ph:image-broken-light"))).toBe(true);
  });

  // Negative test cases

  it("When RANDOM value is given", async () => {
    await commonNegativeTest("55px", true, `${IconSizeValue.large}px`);
  });

  it("When UNDEFINED is given", async () => {
    await commonNegativeTest(undefined, true, `${IconSizeValue.large}px`);
  });

  it("When FALSE is given", async () => {
    await commonNegativeTest(false, true, `${IconSizeValue.large}px`);
  });

  it("When 0 is given", async () => {
    await commonNegativeTest(0, true, `${IconSizeValue.large}px`);
  });

  it("When EMPTY value is passed", async () => {
    await commonNegativeTest('', true, `${IconSizeValue.large}px`);
  });
});

const isValidIconNameFormatTest = async (input: string, result: boolean) => {
  expect(isValidIconNameFormat(input)).toBe(result);
}

const validateIconNameTest = async (input: string, result: string) => {
  const res = await validateIconName(input, baseFallBackIcon);
  expect(res).toBe(result);
}

vi.stubGlobal('$fetch', vi.fn(async (url: string) => {
  if (url.includes('ph:ticket')) {
    return true;
  }
  return null;
}));

describe("Pure functions checking", () => {
  const iconNameFormatTests = [
    { input: 'abc', result: false },
    { input: 'ph:abc', result: true },
    { input: '', result: false },
    { input: ':', result: false },
    { input: ':abc', result: false },
    { input: 'abc:', result: false },
    { input: ':#$', result: false },
    { input: '12312:asdf', result: true },
  ];

  const validateIconNameTests = [
    { input: 'abc', result: baseFallBackIcon },
    { input: 'ph:abc', result: baseFallBackIcon },
    { input: '', result: baseFallBackIcon },
    { input: ':', result: baseFallBackIcon },
    { input: ':abc', result: baseFallBackIcon },
    { input: 'abc:', result: baseFallBackIcon },
    { input: ':#$', result: baseFallBackIcon },
    { input: '12312:asdf', result: baseFallBackIcon },
    { input: 'ph:ticket', result: 'ph:ticket' },
  ];

  // Running isValidIconNameFormat tests
  it('checking the -- isValidIconNameFormat --', () => {
    iconNameFormatTests.forEach(({ input, result }) => {
      isValidIconNameFormatTest(input, result);
    });
  });

  // Running validateIconName tests
  it('checking the -- validateIconName --', async () => {
    for (const { input, result } of validateIconNameTests) {
      await validateIconNameTest(input, result);
    }
  });
});
