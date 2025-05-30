import { DownloadStatusState } from './types'

export function getDisplayStatus(status?: DownloadStatusState): string {
  switch (status) {
    case DownloadStatusState.DOWNLOADING:
      return 'Downloading'
    case DownloadStatusState.COMPLETED:
      return 'Completed'
    case DownloadStatusState.FAILED:
      return 'Failed'
    default:
      return 'Downloading'
  }
}
