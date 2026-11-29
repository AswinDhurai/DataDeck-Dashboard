import * as d3 from 'd3'
import type { D3ChartConfig, D3ChartDatum, D3TooltipPayload } from './types'
import { CHART_COLORS, CHART_FONT_FAMILY, CHART_TEXT_COLORS } from '~/utils/chartTheme'
import {
  SVG_WIDTH,
  SVG_HEIGHT,
  truncateLabel,
  drawSvgTitle,
  renderWaterfallChart,
  renderStepAreaChart,
  renderRadarChart,
  renderParallelChart,
  renderHeatmapChart,
} from './advancedRenderers'

export { SVG_WIDTH, SVG_HEIGHT }

export function hasValidD3Data(config?: D3ChartConfig | null): boolean {
  return Boolean(config && Array.isArray(config.data) && config.data.length > 0)
}

export function isValidD3ChartId(id: string): boolean {
  return /^[a-zA-Z0-9_-]+$/.test(id)
}

export function renderBubbleChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 18, right: 175, bottom: 64, left: 72 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const data = config.data
  const categories = Array.from(new Set(data.map((d) => d.category)))
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const maxPrice = d3.max(data, (d) => d.price) ?? 100
  const minRating = Math.max(0, (d3.min(data, (d) => d.rating) ?? 3) - 0.5)
  const maxRating = Math.min(5, (d3.max(data, (d) => d.rating) ?? 5) + 0.3)
  const maxStock = d3.max(data, (d) => d.stock) ?? 100

  const x = d3.scaleLinear().domain([0, maxPrice * 1.15]).nice().range([0, width])
  const y = d3.scaleLinear().domain([minRating, maxRating]).nice().range([height, 0])
  const r = d3.scaleSqrt().domain([0, maxStock]).range([10, 34])

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  g.append('g')
    .attr('class', 'd3-grid-y')
    .call(d3.axisLeft(y).ticks(5).tickSize(-width).tickFormat(() => ''))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').attr('stroke', CHART_TEXT_COLORS.gridLine).attr('stroke-dasharray', '3,3'))

  g.append('g')
    .attr('class', 'd3-grid-x')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(6).tickSize(-height).tickFormat(() => ''))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').attr('stroke', CHART_TEXT_COLORS.gridLine).attr('stroke-dasharray', '3,3'))

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(6).tickFormat((d) => `$${d}`))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) => sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY))

  g.append('g')
    .call(d3.axisLeft(y).ticks(5))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) => sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY))

  g.append('text')
    .attr('x', width / 2)
    .attr('y', height + 44)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.axisTitle)
    .attr('font-size', '12px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Sales Price ($)')

  g.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -height / 2)
    .attr('y', -48)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.axisTitle)
    .attr('font-size', '12px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Customer Rating (★) • Bubble Size = Stock')

  const nodes = g
    .selectAll('g.d3-bubble-node')
    .data(data)
    .enter()
    .append('g')
    .attr('class', 'd3-bubble-node')
    .attr('transform', (d) => `translate(${x(d.price)},${y(d.rating)})`)

  nodes
    .append('circle')
    .attr('r', (d) => r(d.stock))
    .attr('fill', (d) => color(d.category))
    .attr('fill-opacity', 0.82)
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 2)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      onTooltip?.({
        title: d.title,
        lines: [
          `Category: ${d.category}`,
          `Price: $${d.price.toFixed(2)}`,
          `Rating: ${d.rating.toFixed(2)} ★`,
          `Stock: ${d.stock} units`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  nodes
    .append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '0.35em')
    .attr('fill', '#FFFFFF')
    .attr('font-size', '10px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .attr('pointer-events', 'none')
    .text((d) => (r(d.stock) >= 18 ? truncateLabel(d.title, 10) : ''))

  const legend = svg
    .append('g')
    .attr('class', 'd3-legend')
    .attr('transform', `translate(${SVG_WIDTH - margin.right + 20},${margin.top + 8})`)

  legend
    .append('text')
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Categories')

  categories.forEach((cat, idx) => {
    const row = legend.append('g').attr('transform', `translate(0,${20 + idx * 22})`)
    row.append('circle').attr('cx', 6).attr('cy', 0).attr('r', 6).attr('fill', color(cat))
    row
      .append('text')
      .attr('x', 18)
      .attr('y', 4)
      .attr('fill', CHART_TEXT_COLORS.axisTitle)
      .attr('font-size', '11px')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(truncateLabel(cat, 16))
  })
}

export function renderTreemapChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 10, right: 24, bottom: 20, left: 24 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const grouped = d3.group(config.data, (d) => d.category)
  const hierarchyInput = {
    name: 'Catalog',
    children: Array.from(grouped.entries()).map(([category, items]) => ({
      name: category,
      children: items.map((item) => ({
        name: item.title,
        value: Math.max(1, item.price),
        datum: item,
      })),
    })),
  }

  const root = d3
    .hierarchy<any>(hierarchyInput)
    .sum((d) => d.value || 0)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))

  d3.treemap<any>().size([width, height]).paddingOuter(8).paddingTop(24).paddingInner(4).round(true)(root)

  const categories = Array.from(grouped.keys())
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)
  const defs = svg.append('defs')

  const categoryNodes = g
    .selectAll('g.d3-treemap-group')
    .data(root.children ?? [])
    .enter()
    .append('g')
    .attr('class', 'd3-treemap-group')
    .attr('transform', (d: any) => `translate(${d.x0},${d.y0})`)

  categoryNodes
    .append('rect')
    .attr('width', (d: any) => Math.max(0, d.x1 - d.x0))
    .attr('height', (d: any) => Math.max(0, d.y1 - d.y0))
    .attr('rx', 6)
    .attr('fill', '#F8FAFC')
    .attr('stroke', (d: any) => color(d.data.name))
    .attr('stroke-width', 1.5)

  categoryNodes
    .append('text')
    .attr('x', 8)
    .attr('y', 16)
    .attr('fill', (d: any) => color(d.data.name))
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text((d: any) => `${d.data.name} ($${Number(d.value ?? 0).toFixed(2)})`)

  const leaves = g
    .selectAll('g.d3-treemap-leaf')
    .data(root.leaves())
    .enter()
    .append('g')
    .attr('class', 'd3-treemap-leaf')
    .attr('transform', (d: any) => `translate(${d.x0},${d.y0})`)

  leaves.each(function (d: any, idx: number) {
    const w = Math.max(0, d.x1 - d.x0)
    const h = Math.max(0, d.y1 - d.y0)
    const clipId = `clip-${config.variant}-${idx}`
    defs
      .append('clipPath')
      .attr('id', clipId)
      .append('rect')
      .attr('width', Math.max(0, w - 6))
      .attr('height', Math.max(0, h - 4))

    const leafGroup = d3.select(this)
    const catName = d.parent?.data?.name ?? 'General'

    leafGroup
      .append('rect')
      .attr('width', w)
      .attr('height', h)
      .attr('rx', 4)
      .attr('fill', color(catName))
      .attr('fill-opacity', 0.88)
      .style('cursor', 'pointer')
      .on('mouseenter', (event) => {
        const datum: D3ChartDatum = d.data.datum
        onTooltip?.({
          title: datum.title,
          lines: [
            `Category: ${datum.category}`,
            `Price: $${datum.price.toFixed(2)}`,
            `Rating: ${datum.rating.toFixed(2)} ★`,
            `Stock: ${datum.stock} units`,
          ],
          x: event.offsetX,
          y: event.offsetY,
        })
      })
      .on('mouseleave', () => onTooltip?.(null))

    const textGroup = leafGroup
      .append('g')
      .attr('clip-path', `url(#${clipId})`)
      .attr('pointer-events', 'none')

    if (w > 46 && h > 28) {
      textGroup
        .append('text')
        .attr('x', 8)
        .attr('y', 18)
        .attr('fill', '#FFFFFF')
        .attr('font-size', '11px')
        .attr('font-weight', '600')
        .attr('font-family', CHART_FONT_FAMILY)
        .text(truncateLabel(d.data.name, 20))
    }

    if (w > 46 && h > 44) {
      textGroup
        .append('text')
        .attr('x', 8)
        .attr('y', 34)
        .attr('fill', '#F1F5F9')
        .attr('font-size', '11px')
        .attr('font-family', CHART_FONT_FAMILY)
        .text(`$${Number(d.value ?? 0).toFixed(2)}`)
    }
  })
}

export function renderRadialBarChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const centerX = SVG_WIDTH / 2
  const centerY = topOffset + (SVG_HEIGHT - topOffset) / 2 + 6
  const innerRadius = 64
  const outerRadius = Math.min(SVG_WIDTH, SVG_HEIGHT - topOffset) / 2 - 58

  const sorted = [...config.data].sort((a, b) => b.price - a.price)
  const maxPrice = d3.max(sorted, (d) => d.price) ?? 100
  const categories = Array.from(new Set(sorted.map((d) => d.category)))
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const angleScale = d3
    .scaleBand()
    .domain(sorted.map((d) => d.title))
    .range([0, 2 * Math.PI])
    .padding(0.14)

  const radiusScale = d3.scaleLinear().domain([0, maxPrice * 1.1]).range([innerRadius, outerRadius])

  const g = svg.append('g').attr('transform', `translate(${centerX},${centerY})`)

  const ticks = radiusScale.ticks(4).slice(1)
  ticks.forEach((tickVal) => {
    const ringRadius = radiusScale(tickVal)
    g.append('circle')
      .attr('r', ringRadius)
      .attr('fill', 'none')
      .attr('stroke', CHART_TEXT_COLORS.gridLine)
      .attr('stroke-dasharray', '3,3')

    g.append('text')
      .attr('y', -ringRadius - 3)
      .attr('text-anchor', 'middle')
      .attr('fill', CHART_TEXT_COLORS.axisLabel)
      .attr('font-size', '10px')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(`$${tickVal}`)
  })

  const arcGenerator = d3
    .arc<D3ChartDatum>()
    .innerRadius(innerRadius)
    .outerRadius((d) => radiusScale(d.price))
    .startAngle((d) => angleScale(d.title) ?? 0)
    .endAngle((d) => (angleScale(d.title) ?? 0) + angleScale.bandwidth())
    .padAngle(0.02)
    .padRadius(innerRadius)
    .cornerRadius(4)

  g.selectAll('path.d3-radial-arc')
    .data(sorted)
    .enter()
    .append('path')
    .attr('class', 'd3-radial-arc')
    .attr('d', (d) => arcGenerator(d) ?? '')
    .attr('fill', (d) => color(d.category))
    .attr('fill-opacity', 0.88)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      onTooltip?.({
        title: d.title,
        lines: [
          `Category: ${d.category}`,
          `Price: $${d.price.toFixed(2)}`,
          `Discount: ${(d.discountPercentage ?? 0).toFixed(1)}%`,
          `Rating: ${d.rating.toFixed(2)} ★`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  g.selectAll('g.d3-radial-label')
    .data(sorted)
    .enter()
    .append('g')
    .attr('class', 'd3-radial-label')
    .attr('transform', (d) => {
      const angle = (angleScale(d.title) ?? 0) + angleScale.bandwidth() / 2 - Math.PI / 2
      const labelR = radiusScale(d.price) + 12
      return `translate(${Math.cos(angle) * labelR},${Math.sin(angle) * labelR})`
    })
    .append('text')
    .attr('text-anchor', (d) => {
      const angle = (angleScale(d.title) ?? 0) + angleScale.bandwidth() / 2
      return angle < Math.PI ? 'start' : 'end'
    })
    .attr('dy', '0.35em')
    .attr('fill', CHART_TEXT_COLORS.axisTitle)
    .attr('font-size', '10.5px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text((d) => `${truncateLabel(d.title, 14)} ($${d.price.toFixed(0)})`)

  const avgPrice = d3.mean(sorted, (d) => d.price) ?? 0
  g.append('text')
    .attr('y', -6)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.axisLabel)
    .attr('font-size', '11px')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('AVG PRICE')

  g.append('text')
    .attr('y', 16)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '18px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text(`$${avgPrice.toFixed(2)}`)
}

export function renderSunburstChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const radius = Math.min(SVG_WIDTH - 220, SVG_HEIGHT - topOffset) / 2 - 16
  const centerX = SVG_WIDTH / 2 - 70
  const centerY = topOffset + (SVG_HEIGHT - topOffset) / 2

  const grouped = d3.group(config.data, (d) => d.category)
  const categories = Array.from(grouped.keys())
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const root = d3
    .hierarchy<any>({
      name: 'Catalog',
      children: Array.from(grouped.entries()).map(([cat, items]) => ({
        name: cat,
        children: items.map((item) => ({ name: item.title, value: Math.max(1, item.price), datum: item })),
      })),
    })
    .sum((d) => d.value || 0)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))

  d3.partition<any>().size([2 * Math.PI, radius])(root)
  const totalValue = root.value ?? 1

  const arc = d3
    .arc<any>()
    .startAngle((d) => d.x0)
    .endAngle((d) => d.x1)
    .padAngle((d) => Math.min((d.x1 - d.x0) / 2, 0.015))
    .padRadius(radius / 2)
    .innerRadius((d) => Math.max(52, d.y0))
    .outerRadius((d) => Math.max(54, d.y1 - 2))

  const g = svg.append('g').attr('transform', `translate(${centerX},${centerY})`)

  const slices = root.descendants().filter((d) => d.depth > 0)

  g.selectAll('path.d3-sunburst-arc')
    .data(slices)
    .enter()
    .append('path')
    .attr('class', 'd3-sunburst-arc')
    .attr('d', arc)
    .attr('fill', (d: any) => {
      const cat = d.depth === 1 ? d.data.name : d.parent?.data?.name ?? 'General'
      return color(cat)
    })
    .attr('fill-opacity', (d: any) => (d.depth === 1 ? 0.92 : 0.68))
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 1.5)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d: any) => {
      const val = Number(d.value ?? 0)
      const pct = ((val / totalValue) * 100).toFixed(1)
      onTooltip?.({
        title: d.data.name,
        lines: d.depth === 1
          ? [`Category Total: $${val.toFixed(2)}`, `Share: ${pct}%`, `Products: ${d.children?.length ?? 0}`]
          : [`Category: ${d.parent?.data?.name}`, `Price: $${val.toFixed(2)}`, `Catalog Share: ${pct}%`],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  g.append('text')
    .attr('y', -6)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.axisLabel)
    .attr('font-size', '11px')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('TOTAL VALUE')

  g.append('text')
    .attr('y', 16)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '18px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text(`$${totalValue.toFixed(2)}`)

  const legend = svg
    .append('g')
    .attr('class', 'd3-legend')
    .attr('transform', `translate(${SVG_WIDTH - 200},${topOffset + 40})`)

  legend
    .append('text')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Categories')

  categories.forEach((cat, idx) => {
    const row = legend.append('g').attr('transform', `translate(0,${24 + idx * 24})`)
    row.append('circle').attr('cx', 6).attr('cy', 0).attr('r', 6).attr('fill', color(cat))
    row
      .append('text')
      .attr('x', 18)
      .attr('y', 4)
      .attr('fill', CHART_TEXT_COLORS.axisTitle)
      .attr('font-size', '11px')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(truncateLabel(cat, 18))
  })
}

export function renderCirclePackChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const packWidth = SVG_WIDTH - 48
  const packHeight = SVG_HEIGHT - topOffset - 20

  const grouped = d3.group(config.data, (d) => d.category)
  const categories = Array.from(grouped.keys())
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const root = d3
    .hierarchy<any>({
      name: 'Catalog',
      children: Array.from(grouped.entries()).map(([cat, items]) => ({
        name: cat,
        children: items.map((item) => ({ name: item.title, value: Math.max(1, item.price), datum: item })),
      })),
    })
    .sum((d) => d.value || 0)
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))

  d3.pack<any>().size([packWidth, packHeight]).padding(8)(root)

  const g = svg.append('g').attr('transform', `translate(24,${topOffset + 8})`)

  // Category clusters
  g.selectAll('g.d3-pack-group')
    .data(root.children ?? [])
    .enter()
    .append('g')
    .attr('class', 'd3-pack-group')
    .attr('transform', (d: any) => `translate(${d.x},${d.y})`)
    .each(function (d: any) {
      const grp = d3.select(this)
      grp
        .append('circle')
        .attr('r', d.r)
        .attr('fill', '#F8FAFC')
        .attr('stroke', color(d.data.name))
        .attr('stroke-width', 2)
      grp
        .append('text')
        .attr('y', -d.r + 14)
        .attr('text-anchor', 'middle')
        .attr('fill', color(d.data.name))
        .attr('font-size', '11px')
        .attr('font-weight', '700')
        .attr('font-family', CHART_FONT_FAMILY)
        .text(truncateLabel(d.data.name, 14))
    })

  // Product leaves
  const leaves = g
    .selectAll('g.d3-pack-leaf')
    .data(root.leaves())
    .enter()
    .append('g')
    .attr('class', 'd3-pack-leaf')
    .attr('transform', (d: any) => `translate(${d.x},${d.y})`)

  leaves
    .append('circle')
    .attr('r', (d: any) => Math.max(8, d.r))
    .attr('fill', (d: any) => color(d.parent?.data?.name ?? 'General'))
    .attr('fill-opacity', 0.86)
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 1.5)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d: any) => {
      const datum: D3ChartDatum = d.data.datum
      onTooltip?.({
        title: datum.title,
        lines: [
          `Category: ${datum.category}`,
          `Price: $${datum.price.toFixed(2)}`,
          `Rating: ${datum.rating.toFixed(2)} ★`,
          `Stock: ${datum.stock} units`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  leaves
    .append('text')
    .attr('text-anchor', 'middle')
    .attr('dy', '0.35em')
    .attr('fill', '#FFFFFF')
    .attr('font-size', '10px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .attr('pointer-events', 'none')
    .text((d: any) => (d.r >= 22 ? truncateLabel(d.data.name, 10) : ''))
}

export function renderDonutChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const radius = Math.min(SVG_WIDTH - 260, SVG_HEIGHT - topOffset) / 2 - 20
  const centerX = SVG_WIDTH / 2 - 90
  const centerY = topOffset + (SVG_HEIGHT - topOffset) / 2

  const grouped = Array.from(
    d3.rollup(
      config.data,
      (items) => ({ total: d3.sum(items, (i) => i.price), count: items.length }),
      (d) => d.category
    ),
    ([category, stats]) => ({ category, ...stats })
  ).sort((a, b) => b.total - a.total)

  const totalSum = d3.sum(grouped, (gItem) => gItem.total) || 1
  const color = d3.scaleOrdinal<string>().domain(grouped.map((gItem) => gItem.category)).range(CHART_COLORS)

  const pie = d3.pie<any>().value((d) => d.total).padAngle(0.03)
  const arc = d3.arc<any>().innerRadius(radius * 0.56).outerRadius(radius).cornerRadius(5)

  const g = svg.append('g').attr('transform', `translate(${centerX},${centerY})`)

  g.selectAll('path.d3-donut-slice')
    .data(pie(grouped))
    .enter()
    .append('path')
    .attr('class', 'd3-donut-slice')
    .attr('d', arc)
    .attr('fill', (d: any) => color(d.data.category))
    .attr('fill-opacity', 0.9)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d: any) => {
      const pct = ((d.data.total / totalSum) * 100).toFixed(1)
      onTooltip?.({
        title: d.data.category,
        lines: [
          `Category Total: $${d.data.total.toFixed(2)}`,
          `Share: ${pct}%`,
          `Products: ${d.data.count}`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  g.append('text')
    .attr('y', -8)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.axisLabel)
    .attr('font-size', '11px')
    .attr('font-family', CHART_FONT_FAMILY)
    .text(`${grouped.length} CATEGORIES`)

  g.append('text')
    .attr('y', 16)
    .attr('text-anchor', 'middle')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '20px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text(`$${totalSum.toFixed(2)}`)

  const legend = svg
    .append('g')
    .attr('class', 'd3-legend')
    .attr('transform', `translate(${SVG_WIDTH - 245},${topOffset + 40})`)

  legend
    .append('text')
    .attr('fill', CHART_TEXT_COLORS.title)
    .attr('font-size', '12px')
    .attr('font-weight', '700')
    .attr('font-family', CHART_FONT_FAMILY)
    .text('Category Breakdown')

  grouped.forEach((item, idx) => {
    const pct = ((item.total / totalSum) * 100).toFixed(1)
    const row = legend.append('g').attr('transform', `translate(0,${26 + idx * 24})`)
    row.append('rect').attr('width', 12).attr('height', 12).attr('rx', 3).attr('fill', color(item.category))
    row
      .append('text')
      .attr('x', 18)
      .attr('y', 10)
      .attr('fill', CHART_TEXT_COLORS.axisTitle)
      .attr('font-size', '11px')
      .attr('font-family', CHART_FONT_FAMILY)
      .text(`${truncateLabel(item.category, 14)} • $${item.total.toFixed(0)} (${pct}%)`)
  })
}

export function renderLollipopChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 14, right: 72, bottom: 48, left: 185 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const sorted = [...config.data].sort((a, b) => b.price - a.price)
  const maxPrice = d3.max(sorted, (d) => d.price) ?? 100
  const categories = Array.from(new Set(sorted.map((d) => d.category)))
  const color = d3.scaleOrdinal<string>().domain(categories).range(CHART_COLORS)

  const x = d3.scaleLinear().domain([0, maxPrice * 1.15]).nice().range([0, width])
  const y = d3.scaleBand().domain(sorted.map((d) => d.title)).range([0, height]).padding(0.35)

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(6).tickSize(-height).tickFormat(() => ''))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').attr('stroke', CHART_TEXT_COLORS.gridLine).attr('stroke-dasharray', '3,3'))

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(6).tickFormat((d) => `$${d}`))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) =>
      sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY)
    )

  g.append('g')
    .call(d3.axisLeft(y).tickFormat((d) => truncateLabel(String(d), 22)))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) =>
      sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisTitle).attr('font-size', '11px').attr('font-weight', '600').attr('font-family', CHART_FONT_FAMILY)
    )

  const rows = g
    .selectAll('g.d3-lollipop-row')
    .data(sorted)
    .enter()
    .append('g')
    .attr('class', 'd3-lollipop-row')

  rows
    .append('line')
    .attr('x1', 0)
    .attr('x2', (d) => x(d.price))
    .attr('y1', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('y2', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('stroke', (d) => color(d.category))
    .attr('stroke-width', 3)

  rows
    .append('circle')
    .attr('cx', (d) => x(d.price))
    .attr('cy', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('r', 8)
    .attr('fill', (d) => color(d.category))
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 2)
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      onTooltip?.({
        title: d.title,
        lines: [
          `Category: ${d.category}`,
          `Price: $${d.price.toFixed(2)}`,
          `Rating: ${d.rating.toFixed(2)} ★`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  rows
    .append('text')
    .attr('x', (d) => x(d.price) + 14)
    .attr('y', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2 + 4)
    .attr('fill', CHART_TEXT_COLORS.axisTitle)
    .attr('font-size', '11px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text((d) => `$${d.price.toFixed(2)}`)
}

export function renderDumbbellChart(
  svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const topOffset = drawSvgTitle(svg, config)
  const margin = { top: topOffset + 28, right: 76, bottom: 48, left: 185 }
  const width = SVG_WIDTH - margin.left - margin.right
  const height = SVG_HEIGHT - margin.top - margin.bottom

  const enriched = [...config.data]
    .map((d) => {
      const pct = d.discountPercentage ?? 0
      const discounted = Number((d.price * (1 - pct / 100)).toFixed(2))
      return { ...d, discounted, discountPct: pct }
    })
    .sort((a, b) => b.price - a.price)

  const maxPrice = d3.max(enriched, (d) => d.price) ?? 100
  const x = d3.scaleLinear().domain([0, maxPrice * 1.15]).nice().range([0, width])
  const y = d3.scaleBand().domain(enriched.map((d) => d.title)).range([0, height]).padding(0.35)

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

  // Legend at top of chart area
  const legend = svg.append('g').attr('transform', `translate(${margin.left},${topOffset + 8})`)
  legend.append('circle').attr('cx', 6).attr('cy', 0).attr('r', 5).attr('fill', '#10B981')
  legend.append('text').attr('x', 16).attr('y', 4).attr('fill', CHART_TEXT_COLORS.axisTitle).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY).text('Discounted Price')
  legend.append('circle').attr('cx', 140).attr('cy', 0).attr('r', 5).attr('fill', '#4F46E5')
  legend.append('text').attr('x', 150).attr('y', 4).attr('fill', CHART_TEXT_COLORS.axisTitle).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY).text('List Price')

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(6).tickSize(-height).tickFormat(() => ''))
    .call((sel) => sel.select('.domain').remove())
    .call((sel) => sel.selectAll('line').attr('stroke', CHART_TEXT_COLORS.gridLine).attr('stroke-dasharray', '3,3'))

  g.append('g')
    .attr('transform', `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(6).tickFormat((d) => `$${d}`))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) => sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisLabel).attr('font-size', '11px').attr('font-family', CHART_FONT_FAMILY))

  g.append('g')
    .call(d3.axisLeft(y).tickFormat((d) => truncateLabel(String(d), 22)))
    .call((sel) => sel.select('.domain').attr('stroke', CHART_TEXT_COLORS.gridLine))
    .call((sel) => sel.selectAll('text').attr('fill', CHART_TEXT_COLORS.axisTitle).attr('font-size', '11px').attr('font-weight', '600').attr('font-family', CHART_FONT_FAMILY))

  const rows = g
    .selectAll('g.d3-dumbbell-row')
    .data(enriched)
    .enter()
    .append('g')
    .attr('class', 'd3-dumbbell-row')
    .style('cursor', 'pointer')
    .on('mouseenter', (event, d) => {
      onTooltip?.({
        title: d.title,
        lines: [
          `List Price: $${d.price.toFixed(2)}`,
          `Discounted: $${d.discounted.toFixed(2)}`,
          `Savings: ${d.discountPct.toFixed(1)}% ($${(d.price - d.discounted).toFixed(2)})`,
        ],
        x: event.offsetX,
        y: event.offsetY,
      })
    })
    .on('mouseleave', () => onTooltip?.(null))

  rows
    .append('line')
    .attr('x1', (d) => x(d.discounted))
    .attr('x2', (d) => x(d.price))
    .attr('y1', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('y2', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('stroke', '#94A3B8')
    .attr('stroke-width', 3)

  rows
    .append('circle')
    .attr('cx', (d) => x(d.discounted))
    .attr('cy', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('r', 6.5)
    .attr('fill', '#10B981')
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 1.5)

  rows
    .append('circle')
    .attr('cx', (d) => x(d.price))
    .attr('cy', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2)
    .attr('r', 6.5)
    .attr('fill', '#4F46E5')
    .attr('stroke', '#FFFFFF')
    .attr('stroke-width', 1.5)

  rows
    .append('text')
    .attr('x', (d) => x(d.price) + 12)
    .attr('y', (d) => (y(d.title) ?? 0) + y.bandwidth() / 2 + 4)
    .attr('fill', CHART_TEXT_COLORS.axisLabel)
    .attr('font-size', '10.5px')
    .attr('font-weight', '600')
    .attr('font-family', CHART_FONT_FAMILY)
    .text((d) => `-${d.discountPct.toFixed(0)}%`)
}

export function renderD3Chart(
  svgElement: SVGSVGElement,
  config: D3ChartConfig,
  onTooltip?: (payload: D3TooltipPayload | null) => void
) {
  const svg = d3.select(svgElement)
  svg.selectAll('*').remove()
  svg
    .attr('viewBox', `0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .style('font-family', CHART_FONT_FAMILY)

  svg
    .append('rect')
    .attr('width', SVG_WIDTH)
    .attr('height', SVG_HEIGHT)
    .attr('fill', '#FFFFFF')

  switch (config.variant) {
    case 'bubble':
      renderBubbleChart(svg, config, onTooltip)
      break
    case 'treemap':
      renderTreemapChart(svg, config, onTooltip)
      break
    case 'radialBar':
      renderRadialBarChart(svg, config, onTooltip)
      break
    case 'sunburst':
      renderSunburstChart(svg, config, onTooltip)
      break
    case 'circlePack':
      renderCirclePackChart(svg, config, onTooltip)
      break
    case 'donut':
      renderDonutChart(svg, config, onTooltip)
      break
    case 'lollipop':
      renderLollipopChart(svg, config, onTooltip)
      break
    case 'dumbbell':
      renderDumbbellChart(svg, config, onTooltip)
      break
    case 'waterfall':
      renderWaterfallChart(svg, config, onTooltip)
      break
    case 'stepArea':
      renderStepAreaChart(svg, config, onTooltip)
      break
    case 'radar':
      renderRadarChart(svg, config, onTooltip)
      break
    case 'parallel':
      renderParallelChart(svg, config, onTooltip)
      break
    case 'heatmap':
      renderHeatmapChart(svg, config, onTooltip)
      break
  }
}
