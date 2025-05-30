export enum DownloadStatusState {
  DOWNLOADING = 'downloading',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export interface Props {
  status?: DownloadStatusState // strictly enum type, optional
}
