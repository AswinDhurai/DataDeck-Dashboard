export const CHART_FONT_FAMILY = "'Mullish', system-ui, -apple-system, sans-serif"

export const CHART_COLORS = [
  '#4F46E5',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#F97316',
]

export const CHART_TEXT_COLORS = {
  title: '#173349',
  axisTitle: '#334155',
  axisLabel: '#475569',
  gridLine: '#E2E8F0',
  primarySeries: '#4F46E5',
  areaFill: 'rgba(79, 70, 229, 0.18)',
}

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: 'rgba(15, 23, 42, 0.95)',
  borderColor: '#334155',
  borderWidth: 1,
  borderRadius: 6,
  padding: [8, 12] as [number, number],
  textColor: '#F8FAFC',
  mutedTextColor: '#CBD5E1',
  fontFamily: CHART_FONT_FAMILY,
  fontSize: 12,
  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.25)',
}
