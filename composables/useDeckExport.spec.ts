import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { EChartsOption } from 'echarts'
import {
  exportSlidesToPdf,
  exportSlidesToPptx,
  type ExportSlideItem,
} from './useDeckExport'

const DUMMY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const SAMPLE_SLIDES: ExportSlideItem[] = [
  {
    chartId: 'sales-chart-0',
    title: 'Product Sales Price (Pie)',
    options: { series: [{ type: 'pie', data: [{ name: 'A', value: 10 }] }] } as EChartsOption,
  },
  {
    chartId: 'sales-chart-1',
    title: 'Product Sales Price (Bar)',
    options: { series: [{ type: 'bar', data: [10, 20] }] } as EChartsOption,
  },
]

const pptxWriteFileSpy = vi.fn().mockResolvedValue('DataDeck-Slides.pptx')
const pptxAddShapeSpy = vi.fn()
const pptxAddTextSpy = vi.fn()
const pptxAddImageSpy = vi.fn()
const pptxAddSlideSpy = vi.fn(() => ({
  background: null,
  addShape: pptxAddShapeSpy,
  addText: pptxAddTextSpy,
  addImage: pptxAddImageSpy,
}))

vi.mock('pptxgenjs', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      layout: '',
      title: '',
      ShapeType: { rect: 'rect' },
      addSlide: pptxAddSlideSpy,
      writeFile: pptxWriteFileSpy,
    })),
  }
})

const pdfAddPageSpy = vi.fn()
const pdfSetFillColorSpy = vi.fn()
const pdfRectSpy = vi.fn()
const pdfSetTextColorSpy = vi.fn()
const pdfSetFontSizeSpy = vi.fn()
const pdfTextSpy = vi.fn()
const pdfAddImageSpy = vi.fn()
const pdfSaveSpy = vi.fn()

vi.mock('jspdf', () => {
  return {
    jsPDF: vi.fn().mockImplementation(() => ({
      addPage: pdfAddPageSpy,
      setFillColor: pdfSetFillColorSpy,
      rect: pdfRectSpy,
      setTextColor: pdfSetTextColorSpy,
      setFontSize: pdfSetFontSizeSpy,
      text: pdfTextSpy,
      addImage: pdfAddImageSpy,
      save: pdfSaveSpy,
    })),
  }
})

describe('useDeckExport', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('exports selected slides to .pptx with titles, PNG snapshots, and progress updates', async () => {
    const progressCalls: Array<[number, number]> = []

    await exportSlidesToPptx(SAMPLE_SLIDES, 'CustomDeck.pptx', {
      captureImage: () => DUMMY_PNG,
      onProgress: (completed, total) => progressCalls.push([completed, total]),
    })

    expect(pptxAddSlideSpy).toHaveBeenCalledTimes(2)
    expect(pptxAddTextSpy).toHaveBeenCalledWith(
      'Product Sales Price (Pie)',
      expect.objectContaining({ color: 'FFFFFF', bold: true })
    )
    expect(pptxAddTextSpy).toHaveBeenCalledWith(
      'Product Sales Price (Bar)',
      expect.objectContaining({ color: 'FFFFFF', bold: true })
    )
    expect(pptxAddImageSpy).toHaveBeenCalledTimes(2)
    expect(pptxAddImageSpy).toHaveBeenCalledWith(
      expect.objectContaining({ data: DUMMY_PNG })
    )
    expect(pptxWriteFileSpy).toHaveBeenCalledWith({ fileName: 'CustomDeck.pptx' })
    expect(progressCalls).toEqual([
      [1, 2],
      [2, 2],
    ])
  })

  it('exports selected slides to .pdf using jsPDF without native print dialog', async () => {
    const progressCalls: Array<[number, number]> = []

    await exportSlidesToPdf(SAMPLE_SLIDES, 'CustomDeck.pdf', {
      captureImage: () => DUMMY_PNG,
      onProgress: (completed, total) => progressCalls.push([completed, total]),
    })

    expect(pdfAddPageSpy).toHaveBeenCalledTimes(1)
    expect(pdfTextSpy).toHaveBeenCalledWith('Product Sales Price (Pie)', 480, 34, { align: 'center' })
    expect(pdfTextSpy).toHaveBeenCalledWith('Product Sales Price (Bar)', 480, 34, { align: 'center' })
    expect(pdfAddImageSpy).toHaveBeenCalledTimes(2)
    expect(pdfAddImageSpy).toHaveBeenCalledWith(DUMMY_PNG, 'PNG', 156, 68, 648, 432)
    expect(pdfSaveSpy).toHaveBeenCalledWith('CustomDeck.pdf')
    expect(progressCalls).toEqual([
      [1, 2],
      [2, 2],
    ])
  })

  it('supports D3 slides with wider aspect ratio in PDF export', async () => {
    const d3Slide: ExportSlideItem = {
      chartId: 'sales-chart-4',
      title: 'Price vs. Rating & Stock (D3 Bubble)',
      renderer: 'd3',
      d3Config: {
        variant: 'bubble',
        data: [{ title: 'Item', price: 50, category: 'Tops', rating: 4.5, stock: 25 }],
      },
    }

    await exportSlidesToPdf([d3Slide], 'D3Only.pdf', {
      captureImage: () => DUMMY_PNG,
    })

    expect(pdfAddImageSpy).toHaveBeenCalledWith(DUMMY_PNG, 'PNG', 133, 68, 694, 432)
    expect(pdfSaveSpy).toHaveBeenCalledWith('D3Only.pdf')
  })

  it('throws descriptive error when no slides are provided', async () => {
    await expect(exportSlidesToPptx([])).rejects.toThrow('Select at least one slide')
    await expect(exportSlidesToPdf([])).rejects.toThrow('Select at least one slide')
  })

  it('applies split-sidebar and dark/ocean templates consistently to PPTX and PDF exports', async () => {
    await exportSlidesToPptx(SAMPLE_SLIDES.slice(0, 1), 'SidebarDeck.pptx', {
      templateId: 'split-sidebar',
      captureImage: () => DUMMY_PNG,
    })
    expect(pptxAddShapeSpy).toHaveBeenCalledWith(
      'rect',
      expect.objectContaining({ w: 2.5, h: 5.625, fill: { color: '1E3A8A' } })
    )
    expect(pptxAddTextSpy).toHaveBeenCalledWith(
      'ANALYTICS DECK',
      expect.objectContaining({ color: '93C5FD' })
    )

    vi.clearAllMocks()
    await exportSlidesToPdf(SAMPLE_SLIDES.slice(0, 1), 'DarkDeck.pdf', {
      templateId: 'midnight-dark',
      captureImage: () => DUMMY_PNG,
    })
    // Midnight Dark canvas fill #0F172A -> RGB (15, 23, 42)
    expect(pdfSetFillColorSpy).toHaveBeenCalledWith(15, 23, 42)
    expect(pdfTextSpy).toHaveBeenCalledWith('EXECUTIVE BRIEFING', 42, 26)
    expect(pdfTextSpy).toHaveBeenCalledWith('Product Sales Price (Pie)', 42, 48)
  })
})
