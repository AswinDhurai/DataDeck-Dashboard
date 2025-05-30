export enum IconSizeLabel {
  Small = "small",
  Medium = "medium",
  Large = "large",
  xLarge = "x-large",
  xxLarge = "xx-large",
}

export const baseFallBackIcon = 'ph:image-broken-light';

export const isLabelExist = (labelValue: string): IconSizeLabel | null => {
  return Object.values(IconSizeLabel).includes(labelValue as IconSizeLabel)
    ? labelValue as IconSizeLabel
    : null;
};

export enum IconSizeValue {
  small = 16,
  medium = 24,
  large = 48,
  "x-large" = 64,
  "xx-large" = 128,
}
