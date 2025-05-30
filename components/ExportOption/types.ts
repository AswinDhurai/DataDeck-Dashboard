export enum ExportFormat {
    PDF = 'pdf',
    PPT = 'ppt',
  }
  
  export type ExportOption = {
    label: string
    value: ExportFormat
  }
  
  export type Props = {
    exportOptions: ExportOption[]
    selectExportType: ExportFormat
    isDisabled?: Boolean
  }
  
  export type Emits = {
    'update:selectExportType': [value: ExportFormat]
  }
