export type SlideTemplateId =
  | 'executive-slate'
  | 'midnight-dark'
  | 'editorial-minimal'
  | 'split-sidebar'
  | 'clean-ocean'

export type SlideTemplateLayout = 'banner' | 'editorial' | 'sidebar'

export interface SlideTemplateSpec {
  id: SlideTemplateId
  name: string
  description: string
  layout: SlideTemplateLayout
  kicker: string
  canvasBg: string
  headerBg: string
  accentColor: string
  cardBg: string
  cardBorder: string
  titleColor: string
  kickerColor: string
  footerColor: string
  titleAlign: 'center' | 'left'
}

export const DEFAULT_SLIDE_TEMPLATE_ID: SlideTemplateId = 'executive-slate'

export const SLIDE_TEMPLATES: readonly SlideTemplateSpec[] = [
  {
    id: 'executive-slate',
    name: 'Executive Slate',
    description: 'Deep slate top banner with high-contrast white chart canvas.',
    layout: 'banner',
    kicker: 'DATADECK REPORT',
    canvasBg: '#FFFFFF',
    headerBg: '#1F1135',
    accentColor: '#4F46E5',
    cardBg: '#FFFFFF',
    cardBorder: '#E2E8F0',
    titleColor: '#FFFFFF',
    kickerColor: '#C7D2FE',
    footerColor: '#64748B',
    titleAlign: 'center',
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Dark',
    description: 'Dark navy canvas with sky-blue accent and crisp framed chart card.',
    layout: 'banner',
    kicker: 'EXECUTIVE BRIEFING',
    canvasBg: '#0F172A',
    headerBg: '#0F172A',
    accentColor: '#38BDF8',
    cardBg: '#FFFFFF',
    cardBorder: '#334155',
    titleColor: '#F8FAFC',
    kickerColor: '#38BDF8',
    footerColor: '#94A3B8',
    titleAlign: 'left',
  },
  {
    id: 'editorial-minimal',
    name: 'Editorial Minimal',
    description: 'Clean alabaster report layout with emerald top rule and serif-free ink.',
    layout: 'editorial',
    kicker: 'INSIGHTS SUMMARY',
    canvasBg: '#F8FAFC',
    headerBg: '#F8FAFC',
    accentColor: '#0D9488',
    cardBg: '#FFFFFF',
    cardBorder: '#CBD5E1',
    titleColor: '#0F172A',
    kickerColor: '#0D9488',
    footerColor: '#475569',
    titleAlign: 'left',
  },
  {
    id: 'split-sidebar',
    name: 'Split Sidebar',
    description: 'Left navy title column paired with a full-height white chart stage.',
    layout: 'sidebar',
    kicker: 'ANALYTICS DECK',
    canvasBg: '#FFFFFF',
    headerBg: '#1E3A8A',
    accentColor: '#F59E0B',
    cardBg: '#FFFFFF',
    cardBorder: '#E2E8F0',
    titleColor: '#FFFFFF',
    kickerColor: '#93C5FD',
    footerColor: '#CBD5E1',
    titleAlign: 'left',
  },
  {
    id: 'clean-ocean',
    name: 'Clean Ocean',
    description: 'Soft ice-blue margin frame with an ocean-blue header band.',
    layout: 'banner',
    kicker: 'PERFORMANCE VIEW',
    canvasBg: '#EFF6FF',
    headerBg: '#0284C7',
    accentColor: '#0369A1',
    cardBg: '#FFFFFF',
    cardBorder: '#BFDBFE',
    titleColor: '#FFFFFF',
    kickerColor: '#E0F2FE',
    footerColor: '#0369A1',
    titleAlign: 'center',
  },
] as const

export function getSlideTemplate(templateId?: string | null): SlideTemplateSpec {
  return (
    SLIDE_TEMPLATES.find((template) => template.id === templateId) ?? SLIDE_TEMPLATES[0]
  )
}
