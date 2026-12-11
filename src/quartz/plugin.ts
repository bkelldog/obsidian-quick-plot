// Quick Plot as a Quartz plugin: a transformer that draws ```plot blocks as
// static SVG, and adds the few styles they need. Built into quartz/dist/ by
// `npm run build`; a Quartz site installs it from this repo's quartz/ folder:
//
//   - source:
//       repo: github:bkelldog/obsidian-quick-plot
//       subdir: quartz
//       ref: 0.2.0
//       name: quick-plot
//     enabled: true
//     options:
//       gradient: ink
//
// Its manifest (category, order, default options) is in quartz/package.json.

import { remarkQuickPlot, type RemarkQuickPlotOptions } from "./remark.ts"

export interface QuickPlotOptions extends RemarkQuickPlotOptions {}

// Quartz's theme variables, so plots and their errors follow the site's
// colours in light and dark mode; a site's own styles can override these.
export const QUICK_PLOT_CSS = `
.quick-plot { color: var(--darkgray); margin: 1em 0; }
.quick-plot-svg { display: block; width: 100%; max-width: 640px; height: auto; margin: 0 auto; }
.quick-plot-error { color: var(--secondary); }
.quick-plot-error pre { margin: 0.4em 0 0; }
.quick-plot-line-error { font-size: 0.85em; text-align: center; }
`.trim()

/** The Quartz transformer: Quartz calls it with the options from quartz.config.yaml. */
export default function QuickPlot(opts?: QuickPlotOptions) {
  const options: RemarkQuickPlotOptions = { gradient: opts?.gradient ?? "viridis" }
  return {
    name: "QuickPlot",
    markdownPlugins: () => [[remarkQuickPlot, options]],
    externalResources: () => ({ css: [{ content: QUICK_PLOT_CSS, inline: true }] }),
  }
}

export { plotHtml, remarkQuickPlot, type RemarkQuickPlotOptions } from "./remark.ts"
