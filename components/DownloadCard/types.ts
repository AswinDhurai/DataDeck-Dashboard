export interface Props {
  title: string
  status: Status
}

export type Emits = {
  'retry': []
  'cancel': []
}

export enum Status {
  Downloading = "downloading",
  Completed = "completed",
  Failed = "failed"
}