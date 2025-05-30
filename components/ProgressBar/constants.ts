export const enum ProgressColorValue {
    Success = 'success',
    Error = 'error'
}

export const isValidColor = (value: unknown): string => {
  if (typeof value !== 'string') return ProgressColorValue.Error;
  return Object.values(ProgressColorValue).includes(value as ProgressColorValue)
    ? value
    : ProgressColorValue.Error
}