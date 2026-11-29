import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import PptxGenJS from 'pptxgenjs'
import { jsPDF } from 'jspdf'
import type { D3ChartConfig } from '~/components/D3ChartComponent/types'
import { renderD3Chart, SVG_WIDTH, SVG_HEIGHT } from '~/components/D3ChartComponent/renderers'
import {
  getSlideTemplate,
  type SlideTemplateId,
  type SlideTemplateSpec,
} from '~/utils/slideTemplates'

export interface ExportSlideItem {
  chartId: string
  title: string
  renderer?: 'echarts' | 'd3'
  options?: EChartsOption
  d3Config?: D3ChartConfig
}

export interface ExportProgressCallback {
  (completed: number, total: number): void
}

export interface CaptureSlideOptions {
  captureImage?: (slide: ExportSlideItem) => Promise<string> | string
  onProgress?: ExportProgressCallback
  templateId?: SlideTemplateId
}

/** Default high-DPI pixel ratio for ECharts PNG capture. */
export const EXPORT_PIXEL_RATIO = 4

/**
 * Rasterizes an SVG element to a high-DPI PNG data URL for PPTX/PDF embedding.
 * Uses 4× the base SVG dimensions by default for crisp exported output.
 */
export async function svgElementToPngDataUrl(
  svgElement: SVGSVGElement,
  outWidth = SVG_WIDTH * EXPORT_PIXEL_RATIO,
  outHeight = SVG_HEIGHT * EXPORT_PIXEL_RATIO
): Promise<string> {
  const cloned = svgElement.cloneNode(true) as SVGSVGElement
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  cloned.setAttribute('width', String(outWidth))
  cloned.setAttribute('height', String(outHeight))
  if (!cloned.getAttribute('viewBox')) {
    cloned.setAttribute('viewBox', `0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`)
  }

  const svgString = new XMLSerializer().serializeToString(cloned)
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`

  return await new Promise<string>((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = outWidth
      canvas.height = outHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not initialize 2D canvas context for SVG export.'))
        return
      }
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, outWidth, outHeight)
      ctx.drawImage(img, 0, 0, outWidth, outHeight)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => reject(new Error('Failed to rasterize D3 SVG chart to PNG.'))
    img.src = svgDataUrl
  })
}

async function captureD3SlidePng(slide: ExportSlideItem): Promise<string> {
  if (typeof document === 'undefined') {
    throw new Error(`Cannot render D3 chart "${slide.title}" without a DOM environment.`)
  }

  const existingDom = document.getElementById(slide.chartId)
  if (existingDom && existingDom.tagName.toLowerCase() === 'svg') {
    return await svgElementToPngDataUrl(existingDom as unknown as SVGSVGElement)
  }

  const nestedSvg = existingDom?.querySelector('svg')
  if (nestedSvg) {
    return await svgElementToPngDataUrl(nestedSvg)
  }

  if (!slide.d3Config) {
    throw new Error(`Missing D3 configuration for "${slide.title}".`)
  }

  const tempSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  renderD3Chart(tempSvg, slide.d3Config)
  return await svgElementToPngDataUrl(tempSvg)
}

/**
 * Captures a rendered ECharts or D3.js chart as a high-DPI PNG data URL.
 */
export async function captureChartPng(slide: ExportSlideItem): Promise<string> {
  if (slide.renderer === 'd3') {
    return await captureD3SlidePng(slide)
  }

  const existingDom = typeof document !== 'undefined' ? document.getElementById(slide.chartId) : null
  const existingInstance = existingDom ? echarts.getInstanceByDom(existingDom) : null

  if (existingInstance) {
    const url = existingInstance.getDataURL({
      type: 'png',
      pixelRatio: EXPORT_PIXEL_RATIO,
      backgroundColor: '#ffffff',
    })
    if (url && url.startsWith('data:image/')) {
      return url
    }
  }

  if (typeof document === 'undefined') {
    throw new Error(`Cannot render chart "${slide.title}" without a DOM environment.`)
  }

  // Use a larger offscreen container for sharper rasterisation
  const tempContainer = document.createElement('div')
  tempContainer.style.position = 'fixed'
  tempContainer.style.left = '-9999px'
  tempContainer.style.top = '-9999px'
  tempContainer.style.width = `${SVG_WIDTH * 2}px`
  tempContainer.style.height = `${SVG_HEIGHT * 2}px`
  document.body.appendChild(tempContainer)

  let tempChart: echarts.ECharts | null = null
  try {
    tempChart = echarts.init(tempContainer, undefined, { renderer: 'canvas' })
    tempChart.setOption({ ...(slide.options ?? {}), animation: false })
    const url = tempChart.getDataURL({
      type: 'png',
      pixelRatio: EXPORT_PIXEL_RATIO,
      backgroundColor: '#ffffff',
    })
    if (!url || !url.startsWith('data:image/')) {
      throw new Error(`Failed to generate PNG snapshot for "${slide.title}".`)
    }
    return url
  } finally {
    tempChart?.dispose()
    tempContainer.remove()
  }
}

async function resolveSlideImages(
  slides: ExportSlideItem[],
  opts: CaptureSlideOptions = {}
): Promise<Array<{ slide: ExportSlideItem; imageData: string }>> {
  if (!Array.isArray(slides) || slides.length === 0) {
    throw new Error('Select at least one slide before exporting.')
  }

  const captureFn = opts.captureImage ?? captureChartPng
  const results: Array<{ slide: ExportSlideItem; imageData: string }> = []

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i]
    const imageData = await captureFn(slide)
    results.push({ slide, imageData })
    opts.onProgress?.(i + 1, slides.length)
  }

  return results
}

function stripHash(hex: string): string {
  return hex.replace('#', '').toUpperCase()
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = stripHash(hex)
  const value = Number.parseInt(clean, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function renderPptxTemplateSlide(
  pptx: PptxGenJS,
  slide: ExportSlideItem,
  imageData: string,
  index: number,
  total: number,
  template: SlideTemplateSpec
) {
  const pptSlide = pptx.addSlide()
  pptSlide.background = { color: stripHash(template.canvasBg) }

  if (template.layout === 'sidebar') {
    pptSlide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 2.5,
      h: 5.625,
      fill: { color: stripHash(template.headerBg) },
    })
    pptSlide.addShape(pptx.ShapeType.rect, {
      x: 0.3,
      y: 0.4,
      w: 0.65,
      h: 0.06,
      fill: { color: stripHash(template.accentColor) },
    })
    pptSlide.addText(template.kicker, {
      x: 0.3,
      y: 0.56,
      w: 1.9,
      h: 0.25,
      fontSize: 9,
      bold: true,
      color: stripHash(template.kickerColor),
      align: 'left',
    })
    pptSlide.addText(slide.title, {
      x: 0.3,
      y: 0.9,
      w: 1.9,
      h: 2.1,
      fontSize: 18,
      bold: true,
      color: stripHash(template.titleColor),
      align: 'left',
      valign: 'top',
    })
    pptSlide.addShape(pptx.ShapeType.rect, {
      x: 2.75,
      y: 0.3,
      w: 6.95,
      h: 5.02,
      fill: { color: stripHash(template.cardBg) },
      line: { color: stripHash(template.cardBorder), width: 1 },
    })
    pptSlide.addImage({
      data: imageData,
      x: 2.9,
      y: 0.42,
      w: 6.65,
      h: 4.78,
      sizing: { type: 'contain', w: 6.65, h: 4.78 },
    })
    pptSlide.addText(`Slide ${index + 1} of ${total}  •  DataDeck`, {
      x: 0.3,
      y: 5.15,
      w: 1.9,
      h: 0.25,
      fontSize: 9,
      color: stripHash(template.footerColor),
      align: 'left',
    })
    return
  }

  if (template.layout === 'editorial' || template.id === 'midnight-dark') {
    pptSlide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.08,
      fill: { color: stripHash(template.accentColor) },
    })
    pptSlide.addText(template.kicker, {
      x: 0.5,
      y: 0.16,
      w: 9.0,
      h: 0.22,
      fontSize: 9,
      bold: true,
      color: stripHash(template.kickerColor),
      align: 'left',
    })
    pptSlide.addText(slide.title, {
      x: 0.5,
      y: 0.36,
      w: 9.0,
      h: 0.4,
      fontSize: 19,
      bold: true,
      color: stripHash(template.titleColor),
      align: 'left',
      valign: 'middle',
    })
    if (template.layout === 'editorial') {
      pptSlide.addShape(pptx.ShapeType.rect, {
        x: 0.5,
        y: 0.78,
        w: 9.0,
        h: 0.02,
        fill: { color: stripHash(template.cardBorder) },
      })
    }
    pptSlide.addShape(pptx.ShapeType.rect, {
      x: 0.5,
      y: 0.9,
      w: 9.0,
      h: 4.35,
      fill: { color: stripHash(template.cardBg) },
      line: { color: stripHash(template.cardBorder), width: 1 },
    })
    pptSlide.addImage({
      data: imageData,
      x: 0.65,
      y: 0.98,
      w: 8.7,
      h: 4.18,
      sizing: { type: 'contain', w: 8.7, h: 4.18 },
    })
    pptSlide.addText(`Slide ${index + 1} of ${total}  •  DataDeck`, {
      x: 0.5,
      y: 5.32,
      w: 9.0,
      h: 0.25,
      fontSize: 9,
      color: stripHash(template.footerColor),
      align: template.titleAlign,
    })
    return
  }

  // Standard banner layout ('executive-slate' & 'clean-ocean')
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.72,
    fill: { color: stripHash(template.headerBg) },
  })
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0.72,
    w: 10,
    h: 0.04,
    fill: { color: stripHash(template.accentColor) },
  })

  pptSlide.addText(slide.title, {
    x: 0.4,
    y: 0.1,
    w: 9.2,
    h: 0.52,
    fontSize: 20,
    bold: true,
    color: stripHash(template.titleColor),
    align: 'center',
    valign: 'middle',
  })

  if (template.id !== 'executive-slate') {
    pptSlide.addShape(pptx.ShapeType.rect, {
      x: 0.45,
      y: 0.85,
      w: 9.1,
      h: 4.42,
      fill: { color: stripHash(template.cardBg) },
      line: { color: stripHash(template.cardBorder), width: 1 },
    })
  }

  pptSlide.addImage({
    data: imageData,
    x: 0.6,
    y: 0.85,
    w: 8.8,
    h: 4.4,
    sizing: { type: 'contain', w: 8.8, h: 4.4 },
  })

  pptSlide.addText(`Slide ${index + 1} of ${total}  •  DataDeck`, {
    x: 0.4,
    y: 5.32,
    w: 9.2,
    h: 0.25,
    fontSize: 9,
    color: stripHash(template.footerColor),
    align: 'right',
  })
}

function drawPdfCardFrame(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  cardBg: string,
  cardBorder: string
) {
  doc.setFillColor(...hexToRgb(cardBorder))
  doc.rect(x, y, w, h, 'F')
  doc.setFillColor(...hexToRgb(cardBg))
  doc.rect(x + 1, y + 1, w - 2, h - 2, 'F')
}

function renderPdfTemplatePage(
  doc: jsPDF,
  slide: ExportSlideItem,
  imageData: string,
  index: number,
  total: number,
  template: SlideTemplateSpec
) {
  const pageWidth = 960
  const pageHeight = 540

  if (index > 0) {
    doc.addPage([pageWidth, pageHeight], 'landscape')
  }

  doc.setFillColor(...hexToRgb(template.canvasBg))
  doc.rect(0, 0, pageWidth, pageHeight, 'F')

  if (template.layout === 'sidebar') {
    const sidebarW = 236
    doc.setFillColor(...hexToRgb(template.headerBg))
    doc.rect(0, 0, sidebarW, pageHeight, 'F')

    doc.setFillColor(...hexToRgb(template.accentColor))
    doc.rect(28, 36, 56, 5, 'F')

    doc.setTextColor(...hexToRgb(template.kickerColor))
    doc.setFontSize(9)
    doc.text(template.kicker, 28, 58)

    doc.setTextColor(...hexToRgb(template.titleColor))
    doc.setFontSize(16)
    doc.text(slide.title, 28, 86, { maxWidth: sidebarW - 56 })

    doc.setTextColor(...hexToRgb(template.footerColor))
    doc.setFontSize(10)
    doc.text(`Slide ${index + 1} of ${total}  •  DataDeck`, 28, pageHeight - 24)

    drawPdfCardFrame(doc, 260, 28, 672, 484, template.cardBg, template.cardBorder)
    const chartW = 640
    const chartH = 440
    doc.addImage(imageData, 'PNG', 276, 50, chartW, chartH)
    return
  }

  if (template.layout === 'editorial' || template.id === 'midnight-dark') {
    doc.setFillColor(...hexToRgb(template.accentColor))
    doc.rect(0, 0, pageWidth, 8, 'F')

    doc.setTextColor(...hexToRgb(template.kickerColor))
    doc.setFontSize(9)
    doc.text(template.kicker, 42, 26)

    doc.setTextColor(...hexToRgb(template.titleColor))
    doc.setFontSize(17)
    doc.text(slide.title, 42, 48)

    if (template.layout === 'editorial') {
      doc.setFillColor(...hexToRgb(template.cardBorder))
      doc.rect(42, 60, pageWidth - 84, 1.5, 'F')
    }

    drawPdfCardFrame(doc, 42, 72, pageWidth - 84, 434, template.cardBg, template.cardBorder)
    const chartHeight = 414
    const chartWidth = slide.renderer === 'd3' ? 672 : 636
    const chartX = (pageWidth - chartWidth) / 2
    doc.addImage(imageData, 'PNG', chartX, 82, chartWidth, chartHeight)

    doc.setTextColor(...hexToRgb(template.footerColor))
    doc.setFontSize(10)
    doc.text(
      `Slide ${index + 1} of ${total}  •  DataDeck`,
      template.titleAlign === 'left' ? 42 : pageWidth - 42,
      pageHeight - 14,
      { align: template.titleAlign === 'left' ? 'left' : 'right' }
    )
    return
  }

  // Standard banner layout ('executive-slate' & 'clean-ocean')
  doc.setFillColor(...hexToRgb(template.headerBg))
  doc.rect(0, 0, pageWidth, 56, 'F')

  doc.setFillColor(...hexToRgb(template.accentColor))
  doc.rect(0, 56, pageWidth, 3, 'F')

  doc.setTextColor(...hexToRgb(template.titleColor))
  doc.setFontSize(18)
  doc.text(slide.title, pageWidth / 2, 34, { align: 'center' })

  if (template.id !== 'executive-slate') {
    drawPdfCardFrame(doc, 38, 66, pageWidth - 76, 438, template.cardBg, template.cardBorder)
  }

  const chartHeight = 432
  const chartWidth = slide.renderer === 'd3' ? 694 : 648
  const chartX = (pageWidth - chartWidth) / 2
  const chartY = 68
  doc.addImage(imageData, 'PNG', chartX, chartY, chartWidth, chartHeight)

  doc.setTextColor(...hexToRgb(template.footerColor))
  doc.setFontSize(10)
  doc.text(`Slide ${index + 1} of ${total}  •  DataDeck`, pageWidth - 36, pageHeight - 16, {
    align: 'right',
  })
}

/**
 * Generates and downloads a widescreen PowerPoint (.pptx) file containing
 * slide titles and rendered ECharts/D3.js PNG snapshots using the chosen template.
 */
export async function exportSlidesToPptx(
  slides: ExportSlideItem[],
  fileName = 'DataDeck-Slides.pptx',
  opts: CaptureSlideOptions = {}
): Promise<PptxGenJS> {
  const renderedSlides = await resolveSlideImages(slides, opts)
  const template = getSlideTemplate(opts.templateId)

  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_16x9'
  pptx.title = 'DataDeck Export'

  renderedSlides.forEach(({ slide, imageData }, index) => {
    renderPptxTemplateSlide(pptx, slide, imageData, index, renderedSlides.length, template)
  })

  await pptx.writeFile({ fileName })
  return pptx
}

/**
 * Generates and downloads a multi-page PDF (.pdf) directly using jsPDF
 * without invoking the native browser print dialog, styled by the chosen template.
 */
export async function exportSlidesToPdf(
  slides: ExportSlideItem[],
  fileName = 'DataDeck-Slides.pdf',
  opts: CaptureSlideOptions = {}
): Promise<jsPDF> {
  const renderedSlides = await resolveSlideImages(slides, opts)
  const template = getSlideTemplate(opts.templateId)

  const pageWidth = 960
  const pageHeight = 540
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: [pageWidth, pageHeight],
    compress: true,
  })

  renderedSlides.forEach(({ slide, imageData }, index) => {
    renderPdfTemplatePage(doc, slide, imageData, index, renderedSlides.length, template)
  })

  doc.save(fileName)
  return doc
}
