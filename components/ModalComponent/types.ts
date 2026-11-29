export type Props = {
    // props types
    title?: string,
    subtitle?: string,
    open?: boolean,
    hideDefaultActions?: boolean,
    maxWidthClass?: string,
}

export type Emits = {
    confirm: [],
    cancel: []
}