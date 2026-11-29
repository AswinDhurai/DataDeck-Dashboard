import * as d3 from 'd3'
import type { D3ChartConfig, D3ChartDatum, D3TooltipPayload } from './types'
import { CHART_COLORS, CHART_FONT_FAMILY, CHART_TEXT_COLORS } from '~/utils/chartTheme'

export const SVG_WIDTH = 900
export const SVG_HEIGHT = 560

export function truncateLabel(text: string, maxLen = 18): string {
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text
}

export function drawSvgTitle(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig
): number {
  if (config.showTitle === false || !config.title) return 28

  svg
    .append('text')
    .attr('x', SVG_WIDTH / 2)
    .attr('y', 28)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '20px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text(config.title)

  return 62
}

export function renderWaterfallChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 18, right: 28, bottom: 86, left: 74 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  let cumulative = 0
  const steps = config.data.map((d) => {
    const start = cumulative
    const end = cumulative + d.price
    cumulative = end
    return {
      label: d.title,
      start,
      end,
      value: d.price,
      category: d.category,
      isTotal: false,
      datum: d,
    }
  })

  steps.push({
    label: 'Total',
    start: 0,
    end: cumulative,
    value: cumulative,
    category: 'Total',
    isTotal: true,
    datum: config.data[0],
  })

  const categories = Array.from(new Set(config.data.map((d) => d.category)))
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const x = d3
    .scaleBand()
    .domain(steps.map((s) => s.label))
    .range([0, width])
    .padding(0.28)

  const y = d3.scaleLinear().domain([0, Math.max(10, cumulative * 1.12)]).nice().range([height, 0])

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  g.append('g')
    .call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(() => ''))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').attr('stroke', CHART_TEXT_COLORS.gridLine).attr('stroke-dasharray', '3,3'))

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).tickFormat((d) => truncateLabel(String(d), 12)))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) =>
      sel
        .selectAll('text')
        .attr('fill', CHART_TEXT_COLORS.axisLabel)
        .attr('font-size', '10.5px')
        .attr('font-family', CHART_FONT_FAMILY)
        .attr('transform', 'rotate(-20)')
        .style('text-anchor', 'end')
    )

  g.append('g')
    .call(d3.axisLeft(y).ticks(5).tickFormat((d) => `$${d}`))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) =>
      sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY)
    )

  // Connector lines between steps
  for (let i = 0; i < steps.length - 1; i++) {
    const curr = steps[i]
    const next = steps[i + 1]
    const x1 = (x(curr.label) ?? 0) + x.bandwidth()
    const x2 = x(next.label) ?? 0
    const yPos = y(curr.end)
    g.append('line')
      .attr('x1', x1)
      .attr('x2', x2)
      .attr('y1', yPos)
      .attr('y2', yPos)
      .attr('stroke', '#94A3B8')
      .attr('stroke-dasharray', '3,2')
      .attr('stroke-width', 1)
  }

  const bars = g
    .selectAll('g.d3-waterfall-bar')
    .data(steps)
    .enter()
    .append('g')
    .attr('class', 'd3-waterfall-bar')

  bars
    .append('rect')
    .attr('x', (d) => x(d.label) ?? 0)
    .attr('y', (d) => y(d.end))
    .attr('width', x.bandwidth())
    .attr('height', (d) => Math.max(2, y(d.start) - y(d.end)))
    .attr('rx', 4)
    .attr('fill', (d) => (d.isTotal ? '#1E293B' : color(d.category)))
    .attr('fill-opacity', 0.9)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      onTooltip?.({
        title: d.isTotal ? 'Cumulative Catalog Total' : d.label,
        lines: d.isTotal
          ? [`Total Value: $${d.value.toFixed(2)}`, `Items: ${config.data.length}`]
          : [
              `Category: ${d.category}`,
              `Contribution: +$${d.value.toFixed(2)}`,
              `Running Total: $${d.end.toFixed(2)}`,
            ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  bars
    .append('text')
    .attr('x', (d) => (x(d.label) ?? 0) + x.bandwidth() / 2)
    .attr('y', (d) => y(d.end) - 6)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.axisTitle)
    .attr('font-size', '10px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text((d) => `$${d.value.toFixed(0)}`)
}

export function renderStepAreaChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 18, right: 36, bottom: 84, left: 72 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const data = config.data
  const maxPrice = d3.max(data, (d) => d.price) ?? 100
  const avgPrice = d3.mean(data, (d) => d.price) ?? 0

  const x = d3
    .scalePoint()
    .domain(data.map((d) => d.title))
    .range([0, width])
    .padding(0.3)

  const y = d3.scaleLinear().domain([0, Math.max(10, maxPrice * 1.18)]).nice().range([height, 0])

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  g.append('g')
    .call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(() => ''))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').attr('stroke', CHART_TEXT_COLORS.gridLine).attr('stroke-dasharray', '3,3'))

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).tickFormat((d) => truncateLabel(String(d), 12)))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) =>
      sel
        .selectAll('text')
        .attr('fill', CHART_TEXT_COLORS.axisLabel)
        .attr('font-size', '10.5px')
        .attr('font-family', CHART_FONT_FAMILY)
        .attr('transform', 'rotate(-20)')
        .style('text-anchor', 'end')
    )

  g.append('g')
    .call(d3.axisLeft(y).ticks(5).tickFormat((d) => `$${d}`))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) =>
      sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY)
    )

  const area = d3
    .area<D3ChartDatum>()
    .x((d) => x(d.title) ?? 0)
    .y0(height)
    .y1((d) => y(d.price))
    .curve(d3.curveStepAfter)

  const line = d3
    .line<D3ChartDatum>()
    .x((d) => x(d.title) ?? 0)
    .y((d) => y(d.price))
    .curve(d3.curveStepAfter)

  g.append('path')
    .datum(data)
    .attr('class', 'd3-step-area')
    .attr('fill', CHART_TEXT_COLORS.areaFill)
    .attr('d', area)

  g.append('path')
    .datum(data)
    .attr('class', 'd3-step-line')
    .attr('fill', 'none')
    .attr('stroke', CHART_TEXT_COLORS.primarySeries)
    .attr('stroke-width', 2.5)
    .attr('d', line)

  // Average threshold line
  g.append('line')
    .attr('x1', 0)
    .attr('x2', width)
    .attr('y1', y(avgPrice))
    .attr('y2', y(avgPrice))
    .attr('stroke', '#F59E0B')
    .attr('stroke-width', 1.5)
    .attr('stroke-dasharray', '6,4')

  g.append('text')
    .attr('x', width - 4)
    .attr('y', y(avgPrice) - 6)
    .attr('text-anchor', 'end')
    .attr('fill', '#B45309')
    .attr('font-size', '11px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text(`Average: $${avgPrice.toFixed(2)}`)

  g.selectAll('circle.d3-step-point')
    .data(data)
    .enter()
    .append('circle')
    .attr('class', 'd3-step-point')
    .attr('cx', (d) => x(d.title) ?? 0)
    .attr('cy', (d) => y(d.price))
    .attr('r', 5)
    .attr('fill', CHART_TEXT_COLORS.primarySeries)
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 2)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      const delta = d.price - avgPrice
      onTooltip?.({
        title: d.title,
        lines: [
          `Category: ${d.category}`,
          `Price: $${d.price.toFixed(2)}`,
          `vs Average: ${delta >= 0 ? '+' : ''}$${delta.toFixed(2)}`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))
}

export function renderRadarChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const centerX = SVG_WIDTH / 2 - 70
  const centerY = topOffset + (SVG_HEIGHT - topOffset) / 2 + 8
  const radius = Math.min(SVG_WIDTH - 220, SVG_HEIGHT - topOffset) / 2 - 48

  const topItems = [...config.data].sort((a, b) => b.price - a.price).slice(0, 4)
  const maxPrice = Math.max(1, d3.max(config.data, (d) => d.price) ?? 1)
  const maxStock = Math.max(1, d3.max(config.data, (d) => d.stock) ?? 1)
  const maxDiscount = Math.max(1, d3.max(config.data, (d) => d.discountPercentage ?? 0) ?? 20)

  const axes = [
    { key: 'price', label: 'Price', getValue: (d: D3ChartDatum) => d.price / maxPrice, format: (d: D3ChartDatum) => `$${d.price.toFixed(2)}` },
    { key: 'rating', label: 'Rating', getValue: (d: D3ChartDatum) => d.rating / 5, format: (d: D3ChartDatum) => `${d.rating.toFixed(2)} ★` },
    { key: 'stock', label: 'Stock', getValue: (d: D3ChartDatum) => d.stock / maxStock, format: (d: D3ChartDatum) => `${d.stock} units` },
    { key: 'discount', label: 'Discount %', getValue: (d: D3ChartDatum) => (d.discountPercentage ?? 0) / maxDiscount, format: (d: D3ChartDatum) => `${(d.discountPercentage ?? 0).toFixed(1)}%` },
  ]

  const angleSlice = (Math.PI * 2) / axes.length
  const rScale = d3.scaleLinear().domain([0, 1]).range([0, radius])
  const color = d3.scaleOrdinal<string>().domain(topItems.map((d) => d.title)).range(CHART_COLORS)

  const g = svg.append('g').attr('transform', `translate(${centerX},${centerY})`)

  // Spiderweb concentric polygons
  ;[0.25, 0.5, 0.75, 1].forEach((level) => {
    const pts = axes.map((_, i) => {
      const a = angleSlice * i - Math.PI / 2
      return [Math.cos(a) * rScale(level), Math.sin(a) * rScale(level)] as [number, number]
    })
    g.append('polygon')
      .attr('points', pts.map((p) => p.join(',')).join(' '))
      .attr('fill', 'none')
      .attr('stroke', CHART_TEXT_COLORS.gridLine)
      .attr('stroke-dasharray', level < 1 ? '3,3' : 'none')
  })

  // Axes spokes & labels
  axes.forEach((axis, i) => {
    const angle = angleSlice * i - Math.PI / 2
    const x2 = Math.cos(angle) * radius
    const y2 = Math.sin(angle) * radius

    g.append('line')
      .attr('x1', 0)
      .attr('y1', 0)
      .attr('x2', x2)
      .attr('y2', y2)
      .attr('stroke', CHART_TEXT_COLORS.gridLine)

    g.append('text')
      .attr('x', Math.cos(angle) * (radius + 20))
      .attr('y', Math.sin(angle) * (radius + 20))
      .attr('dy', '0.35em')
      .attr('text-anchor', Math.abs(Math.cos(angle)) < 0.1 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end')
      .attr('fill', CHART_TEXT_COLORS.axisTitle)
      .attr('font-size', '12px')
      .attr('font-weight', '700')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(axis.label)
  })

  const radarLine = d3
    .lineRadial<number>()
    .radius((v) => rScale(Math.max(0.08, v)))
    .angle((_, i) => i * angleSlice)
    .curve(d3.curveLinearClosed)

  topItems.forEach((item) => {
    const values = axes.map((a) => a.getValue(item))
    const itemColor = color(item.title)

    g.append('path')
      .datum(values)
      .attr('class', 'd3-radar-area')
      .attr('d', radarLine)
      .attr('fill', itemColor)
      .attr('fill-opacity', 0.16)
      .attr('stroke', itemColor)
      .attr('stroke-width', 2.2)
      .style('cursor', 'pointer')
      .on('mouseenter', (event) => {
        onTooltip?.({
          title: item.title,
          lines: axes.map((a) => `${a.label}: ${a.format(item)}`),
          x: event.offsetX,
          y: event.offsetY,
        })
      })
      .on('mouseleave', () => onTooltip?.(null))
  })

  const legend = svg
    .append('g')
    .attr('class', 'd3-legend')
    .attr('transform', `translate(${SVG_WIDTH - 210},${topOffset + 40})`)

  legend
    .append('text')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Top Products Profile')

  topItems.forEach((item, idx) => {
    const row = legend.append('g').attr('transform', `translate(0,${24 + idx * 24})`)
    row.append('rect').attr('width', 12).attr('height', 12).attr('rx', 3).attr('fill', color(item.title))
    row
      .append('text')
      .attr('x', 18)
      .attr('y', 10)
      .attr('fill', CHART_TEXT_COLORS.axisTitle)
      .attr('font-size', '11px')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(truncateLabel(item.title, 22))
  })
}

export function renderParallelChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 34, right: 175, bottom: 34, left: 64 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const data = config.data
  const dimensions = [
    { key: 'price', label: 'Price ($)', domain: [0, Math.max(10, d3.max(data, (d) => d.price) ?? 100)] as [number, number], get: (d: D3ChartDatum) => d.price },
    { key: 'rating', label: 'Rating (★)', domain: [0, 5] as [number, number], get: (d: D3ChartDatum) => d.rating },
    { key: 'stock', label: 'Stock (units)', domain: [0, Math.max(10, d3.max(data, (d) => d.stock) ?? 100)] as [number, number], get: (d: D3ChartDatum) => d.stock },
    { key: 'discount', label: 'Discount (%)', domain: [0, Math.max(10, d3.max(data, (d) => d.discountPercentage ?? 0) ?? 30)] as [number, number], get: (d: D3ChartDatum) => d.discountPercentage ?? 0 },
  ]

  const x = d3.scalePoint().domain(dimensions.map((d) => d.key)).range([0, width])
  const yScales = new Map<string, d3.ScaleLinear<number, number>>()
  dimensions.forEach((dim) => {
    yScales.set(dim.key, d3.scaleLinear().domain(dim.domain).nice().range([height, 0]))
  })

  const categories = Array.from(new Set(data.map((d) => d.category)))
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  const lineGenerator = d3.line<[number, number]>()
  const pathForDatum = (d: D3ChartDatum) => {
    const pts = dimensions.map((dim) => [
      x(dim.key) ?? 0,
      yScales.get(dim.key)!(dim.get(d)),
    ] as [number, number])
    return lineGenerator(pts) ?? ''
  }

  g.selectAll('path.d3-parallel-line')
    .data(data)
    .enter()
    .append('path')
    .attr('class', 'd3-parallel-line')
    .attr('d', pathForDatum)
    .attr('fill', 'none')
    .attr('stroke', (d) => color(d.category))
    .attr('stroke-width', 2.4)
    .attr('stroke-opacity', 0.72)
    .style('cursor', 'pointer')
    .on('mouseenter', function (event, d) {
      d3.select(this).attr('stroke-width', 4).attr('stroke-opacity', 1)
      onTooltip?.({
        title: d.title,
        lines: [
          `Category: ${d.category}`,
          `Price: $${d.price.toFixed(2)}`,
          `Rating: ${d.rating.toFixed(2)} ★`,
          `Stock: ${d.stock} units`,
          `Discount: ${(d.discountPercentage ?? 0).toFixed(1)}%`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', function () {
      d3.select(this).attr('stroke-width', 2.4).attr('stroke-opacity', 0.72)
      onTooltip?.(null)
    })

  // Render vertical axes
  const axisGroups = g
    .selectAll('g.d3-parallel-axis')
    .data(dimensions)
    .enter()
    .append('g')
    .attr('class', 'd3-parallel-axis')
    .attr('transform', (dim) => `translate(${x(dim.key) ?? 0},0)`)

  axisGroups.each(function (dim) {
    d3.select(this)
      .call(d3.axisLeft(yScales.get(dim.key)!).ticks(5))
      .call((sel) => sel.select('.domain').attr('stroke', '#94A3B8'))
      .call((sel) =>
        sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '10px').attr('font-family', CHART_FONT_FAMILY)
      )
  })

  axisGroups
    .append('text')
    .attr('y', -14)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text((dim) => dim.label)

  const legend = svg
    .append('g')
    .attr('class', 'd3-legend')
    .attr('transform', `translate(${SVG_WIDTH - margin.right + 24},${margin.top})`)

  legend
    .append('text')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Categories')

  categories.forEach((cat, idx) => {
    const row = legend.append('g').attr('transform', `translate(0,${22 + idx * 22})`)
    row.append('line').attr('x1', 0).attr('x2', 14).attr('y1', 0).attr('y2', 0).attr('stroke', color(cat)).attr('stroke-width', 3)
    row
      .append('text')
      .attr('x', 20)
      .attr('y', 4)
      .attr('fill', CHART_TEXT_COLORS.axisTitle)
      .attr('font-size', '11px')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(truncateLabel(cat, 16))
  })
}

export function renderHeatmapChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 32, right: 32, bottom: 26, left: 175 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const data = config.data
  const metrics = [
    { key: 'price', label: 'Price ($)', max: Math.max(1, d3.max(data, (d) => d.price) ?? 1), get: (d: D3ChartDatum) => d.price, fmt: (v: number) => `$${v.toFixed(2)}` },
    { key: 'rating', label: 'Rating (★)', max: 5, get: (d: D3ChartDatum) => d.rating, fmt: (v: number) => `${v.toFixed(2)} ★` },
    { key: 'stock', label: 'Stock', max: Math.max(1, d3.max(data, (d) => d.stock) ?? 1), get: (d: D3ChartDatum) => d.stock, fmt: (v: number) => `${v}` },
    { key: 'discount', label: 'Discount (%)', max: Math.max(1, d3.max(data, (d) => d.discountPercentage ?? 0) ?? 20), get: (d: D3ChartDatum) => d.discountPercentage ?? 0, fmt: (v: number) => `${v.toFixed(1)}%` },
  ]

  const x = d3.scaleBand().domain(metrics.map((m) => m.label)).range([0, width]).padding(0.08)
  const y = d3.scaleBand().domain(data.map((d) => d.title)).range([0, height]).padding(0.1)
  const colorScale = d3.scaleLinear<string>().domain([0, 0.5, 1]).range(['#EEF2FF', '#6366F1', '#312E81'])

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  g.append('g')
    .call(d3.axisTop(x))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').remove())
    .call((sel) =>
      sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.title).attr('font-size', '12px').attr('font-weight', '700').attr('font-family', CHART_FONT_FAMILY)
    )

  g.append('g')
    .call(d3.axisLeft(y).tickFormat((d) => truncateLabel(String(d), 22)))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').remove())
    .call((sel) =>
      sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisTitle).attr('font-size', '11px').attr('font-weight', '600').attr('font-family', CHART_FONT_FAMILY)
    )

  const cells: Array<{
    datum: D3ChartDatum
    metricLabel: string
    rawVal: number
    formatted: string
    norm: number
  }> = []

  data.forEach((datum) => {
    metrics.forEach((m) => {
      const rawVal = m.get(datum)
      cells.push({
        datum,
        metricLabel: m.label,
        rawVal,
        formatted: m.fmt(rawVal),
        norm: Math.min(1, Math.max(0, rawVal / m.max)),
      })
    })
  })

  const cellGroups = g
    .selectAll('g.d3-heatmap-cell')
    .data(cells)
    .enter()
    .append('g')
    .attr('class', 'd3-heatmap-cell')

  cellGroups
    .append('rect')
    .attr('x', (c) => x(c.metricLabel) ?? 0)
    .attr('y', (c) => y(c.datum.title) ?? 0)
    .attr('width', x.bandwidth())
    .attr('height', y.bandwidth())
    .attr('rx', 5)
    .attr('fill', (c) => colorScale(c.norm))
    .style('cursor', 'pointer')
    .on('mouseenter', (event, c) => {
      onTooltip?.({
        title: c.datum.title,
        lines: [
          `Metric: ${c.metricLabel}`,
          `Value: ${c.formatted}`,
          `Relative Intensity: ${(c.norm * 100).toFixed(0)}%`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  cellGroups
    .append('text')
    .attr('x', (c) => (x(c.metricLabel) ?? 0) + x.bandwidth() / 2)
    .attr('y', (c) => (y(c.datum.title) ?? 0) + y.bandwidth() / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', 'middle')
    .attr('fill', (c) => (c.norm >= 0.45 ? '#FFFFFF' : CHART_TEXT_COLORS.title))
    .attr('font-size', '11px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .attr('pointer-events', 'none')
    .text((c) => c.formatted)
}
