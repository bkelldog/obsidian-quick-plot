// The remark plugin behind Quick Plot's Quartz plugin (plugin.ts): draws
// ```plot code blocks as static SVG when a Quartz site is built, the way the
// Obsidian plugin draws them in a note. Replaces each block's mdast `code`
// node with raw HTML, which Quartz passes through to the page.

import { visit } from "unist-util-visit"
import { type Problem, renderPlot } from "../core/index.ts"
import type { GradientName } from "../core/style/heightmap.ts"

export interface RemarkQuickPlotOptions {
  /** The scale for colouring by value: "viridis" (the default) or "ink". */
  gradient?: GradientName
}

interface CodeNode {
  type: string
  lang?: string | null
  value: string
}

const GRADIENTS: GradientName[] = ["viridis", "ink"]

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** "Line 2: …", with the expression and a caret under the problem when it's a typing mistake. */
function problemHtml(problem: Problem, cls: string): string {
  const caret = problem.detail ? `<pre>${esc(problem.detail.text)}\n${" ".repeat(problem.detail.position)}^</pre>` : ""
  return `<div class="${cls}"><div>${esc(`Line ${problem.line}: ${problem.message}`)}</div>${caret}</div>`
}

export function plotHtml(source: string, options: RemarkQuickPlotOptions = {}): { html: string; errors: string[] } {
  // Quartz pages are light unless its theme script says dark, so don't fall
  // back to the system setting the way a plain page would.
  const result = renderPlot(source, { followSystemTheme: false, gradient: options.gradient ?? "viridis" })
  if (!result.ok) {
    return { html: `<div class="quick-plot">${problemHtml(result, "quick-plot-error")}</div>`, errors: [`Line ${result.line}: ${result.message}`] }
  }
  // Lines left out show under the plot. Notes are hints for the writer (how
  // loose input was read), so they show in Obsidian but not on the page.
  const left = result.errors.map((p) => problemHtml(p, "quick-plot-error quick-plot-line-error")).join("")
  return { html: `<div class="quick-plot">${result.svg}${left}</div>`, errors: result.errors.map((p) => `Line ${p.line}: ${p.message}`) }
}

export function remarkQuickPlot(options: RemarkQuickPlotOptions = {}) {
  if (options.gradient !== undefined && !GRADIENTS.includes(options.gradient)) {
    throw new Error(`Quick Plot: gradient must be ${GRADIENTS.map((g) => `"${g}"`).join(" or ")}, not ${JSON.stringify(options.gradient)}.`)
  }
  return (tree: any, file: any) => {
    visit(tree, "code", (node: CodeNode) => {
      if (node.lang !== "plot") return
      const { html, errors } = plotHtml(node.value, options)
      for (const error of errors) console.warn(`Quick Plot: ${file.data?.slug ?? file.path}: ${error}`)
      const replaced = node as unknown as { type: string; value: string; lang?: unknown; meta?: unknown }
      replaced.type = "html"
      replaced.value = html
      delete replaced.lang
      delete replaced.meta
    })
  }
}
