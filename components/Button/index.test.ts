import { describe, it, expect, beforeEach } from "vitest";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { VueWrapper, MountingOptions } from "@vue/test-utils";
import Button from "./index.vue";
import { ButtonTypeValue, IconButtonSizeValue, ButtonVariantValue, ButtonActionValue } from "./constants";
import { nextTick } from "vue";

let wrapper: VueWrapper;

let defaultMountOption = {
  props: {
    buttonType: ButtonTypeValue.Normal,
    iconButtonSize: IconButtonSizeValue.Large,
    buttonVariant: ButtonVariantValue.Primary,
    buttonAction: ButtonActionValue.Click,
    disabled: false
  },
  slots: {
    default: "default",
  },
  global: {
    stubs: {
        BaseIcon: {
            template: '<div class="base-stub-icon" :data-name="iconName"></div>',
            props: ['iconName']
        }
    }
  },
};

// beforeEach(() => {
//   defaultMountOption = structuredClone(defaultMountOption);
// });

describe("Component Test", () => {
  // 1. Props related
  it("renders with default props", async () => {
    wrapper = await mountSuspended(Button, defaultMountOption);
    expect(wrapper.props().buttonType).toBe('normal');
    expect(wrapper.props().iconButtonSize).toBe('icon-large');
    expect(wrapper.props().buttonVariant).toBe('primary');
    expect(wrapper.props().buttonAction).toBe('click');
    expect(wrapper.props().disabled).toBe(false);
  });

  // 1.1 buttonType
  it("when button type is normal, it should display slot content", async () => {
    defaultMountOption.slots = {
      default: "button type normal",
    };
    wrapper = await mountSuspended(Button, defaultMountOption);
    expect(wrapper.text()).toContain("button type normal");
    defaultMountOption.slots = {
      default: "default",
    };
  });

  it("when button type is icon, it should display icon instead of slot content", async () => {
    defaultMountOption.props.buttonType = ButtonTypeValue.Icon;
    defaultMountOption.slots = {
      default: "button type icon",
    };
    wrapper = await mountSuspended(Button, defaultMountOption);
    await nextTick();
    const icon = wrapper.find(".base-stub-icon");
    expect(icon.exists()).toBe(true);
  });

  it("when button type is icon and slot content is invalid, then it should show default icon", async () => {
    defaultMountOption.props.buttonType = ButtonTypeValue.Icon;
    wrapper = await mountSuspended(Button, defaultMountOption);
    await nextTick();
    const icon = wrapper.find(".base-stub-icon");
    expect(icon.attributes("fallbackiconname")).toBe("fc:fallback-button-icon");
  });

  // 1.2 variant
  it("when variant is changed, it should add the corresponding class", async () => {
    defaultMountOption.props.buttonVariant = ButtonVariantValue.Tertiary;
    wrapper = await mountSuspended(Button, defaultMountOption);
    await nextTick();
    expect(wrapper.find("button").element.classList).toContain("vz:btn-tertiary");
  });

  it("for button type icon and variant is primary, the variant should change to secondary", async () => {
    defaultMountOption.props.buttonType = ButtonTypeValue.Icon;
    defaultMountOption.props.buttonVariant = ButtonVariantValue.Primary;
    wrapper = await mountSuspended(Button, defaultMountOption);
    await nextTick();
    expect(wrapper.find("button").element.classList).toContain(
      "vz:btn-icon-secondary"
    );
  });

  //1.4 disabled
  it("if disabled is true, the button should have disabled attribute", async () => {
    defaultMountOption.props.disabled = true;
    wrapper = await mountSuspended(Button, defaultMountOption);
    const button = wrapper.find("button");
    expect(button.attributes("disabled")).toBeDefined();
  });

  it("if disabled is true, clicking the button should not emit any event", async () => {
    defaultMountOption.props.disabled = true;
    wrapper = await mountSuspended(Button, defaultMountOption);
    const button = wrapper.find("button");
    await button.trigger("click");
    expect(wrapper.emitted()).toEqual({});
  });

//   // 2. slots related
  it("renders with default slot", async () => {
    defaultMountOption.props.buttonType = ButtonTypeValue.Normal;
    defaultMountOption.slots = {
      default: "default",
    };
    wrapper = await mountSuspended(Button, defaultMountOption);
    expect(wrapper.text()).toBe("default");
  });

  it("slot not given & button type is normal, It should show the default text", async () => {
    defaultMountOption.slots = {
      default: "",
    };
    defaultMountOption.props.buttonType = ButtonTypeValue.Normal;
    wrapper = await mountSuspended(Button, defaultMountOption);
    console.log(wrapper.text());
    expect(wrapper.text()).toBe("Click");
  });

  it("slot not given and button type is icon", async () => {
    defaultMountOption.slots = {
      default: "",
    };
    defaultMountOption.props.buttonType = ButtonTypeValue.Icon;
    wrapper = await mountSuspended(Button, defaultMountOption);
    await nextTick();
    const icon = wrapper.find(".base-stub-icon");
    expect(icon.attributes("fallbackiconname")).toBe("fc:fallback-button-icon");
  });
});
