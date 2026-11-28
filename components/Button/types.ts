import type { ButtonActionValue, ButtonTypeValue, ButtonVariantValue, IconButtonSizeValue } from "./constants";

export type Props = {
    // props types
    buttonType?: ButtonTypeValue,
    iconButtonSize?: IconButtonSizeValue,
    buttonVariant?: ButtonVariantValue,
    buttonAction?: ButtonActionValue,
    disabled?: boolean,
}
