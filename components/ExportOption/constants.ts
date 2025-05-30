import { ExportFormat } from "./types"

export const selectedFormat = ref<ExportFormat>(ExportFormat.PDF)

export const exportFormats = [
  { label: 'PDF', value: ExportFormat.PDF },
  { label: 'PPT', value: ExportFormat.PPT }
]
