export type Props = {
  label?: string
  selectedSlides?: number | null
  totalSlides?: number | null
  downloadedSlides?: number | null
  isDownloadMode: boolean
}

export type Emits = {
  'update:selectedSlides': [value: number]
  'update:downloadedSlides': [value: number]
}
