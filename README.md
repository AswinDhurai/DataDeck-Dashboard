# Data Deck

A Nuxt 3 web application for building interactive data visualization decks, presenting slideshows, and exporting presentations to PDF and PowerPoint.

**Live Demo:** [https://data-deck-ten.vercel.app/](https://data-deck-ten.vercel.app/)

## Features

- **Interactive Data Visualizations**: Render charts and custom visualizations powered by **ECharts** and **D3.js**.
- **Slideshow Presentation**: Present decks in-browser using **Reveal.js** (`/slideshow`) alongside a dashboard view (`/dashboard`).
- **Multi-Format Export**: Export selected slides and charts to **PDF** (`jspdf`) and **PowerPoint** (`pptxgenjs`) with progress tracking.
- **Customizable Slide Templates & Themes**: Configurable slide templates, chart themes, and custom SVG icon collections.
- **Component-Driven UI**: Developed with **Storybook** and tested with **Vitest** and **Vue Test Utils**.

## Tech Stack

- **Framework**: [Nuxt 3](https://nuxt.com/) (SPA mode, `ssr: false`) & [Vue 3](https://vuejs.org/)
- **Language**: TypeScript
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **State Management**: [Pinia](https://pinia.vuejs.org/)
- **Data Visualization**: [ECharts](https://echarts.apache.org/) & [D3.js](https://d3js.org/)
- **Presentation & Export**: [Reveal.js](https://revealjs.com/), [jsPDF](https://parall.ax/products/jspdf), [PptxGenJS](https://gitbrent.github.io/PptxGenJS/)
- **Testing & Docs**: [Vitest](https://vitest.dev/), [Storybook](https://storybook.js.org/)

## Project Structure

```text
├── assets/          # Stylesheets and custom SVG icons
├── components/      # UI, chart (ECharts/D3), slide, and export components
├── composables/     # Reusable composables (chart configs, deck export, slides, theme)
├── layouts/         # Application layouts
├── pages/           # App routes (index, dashboard, slideshow)
├── public/          # Static public assets
├── server/          # Nitro server API routes
├── utils/           # Chart theme and slide template utilities
└── .storybook/      # Storybook configuration
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- `npm`, `pnpm`, `yarn`, or `bun`

### Installation

```bash
npm install
```

### Development Server

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

### Production Build

Build the application for production or static generation:

```bash
npm run build
# or
npm run generate
```

Preview the production build locally:

```bash
npm run preview
```

## Testing & Storybook

Run the unit and component test suite with Vitest:

```bash
npm run test
```

Start Storybook on `http://localhost:6006`:

```bash
npm run storybook
```

Build the static Storybook site:

```bash
npm run build-storybook
```
