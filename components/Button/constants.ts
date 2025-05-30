export const enum ButtonVariantValue {
  Primary = "primary",
  Secondary = "secondary",
  Tertiary = "tertiary",
}

export const isValidButtonVariant = (variant: string): ButtonVariantValue | null => {
    return Object.values(ButtonVariantValue).includes(variant)
        ? variant as ButtonVariantValue
        : null;
};

export const enum ButtonTypeValue {
  Normal = "normal",
  Icon = "icon",
}

export const enum ButtonActionValue {
    Click = "click",
    Upload = "upload"
}

export const isValidButtonAction = (action: string): ButtonActionValue | null => {
    return Object.values(ButtonActionValue).includes(action)
        ? action as ButtonVariantValue
        : null;
};

export const enum IconButtonSizeValue {
  XSmall = "icon-x-small",
  Small = "icon-small",
  Medium = "icon-medium",
  Large = "icon-large",
  XLarge = "icon-x-large",
  XXLarge = "icon-xx-large",
}

export const isValidIconButtonSize = (sizeValue: string): IconButtonSizeValue | null => {
  return Object.values(IconButtonSizeValue).includes(sizeValue)
    ? sizeValue as IconButtonSizeValue
    : null;
};
