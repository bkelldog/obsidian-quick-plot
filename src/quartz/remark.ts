// The Quartz side of Quick Plot: a remark plugin that draws ```plot code
// blocks as static SVG when a Quartz site is built, the way the Obsidian
// plugin draws them in a note. Replaces each block's mdast `code` node with
// raw HTML, which Quartz passes through to the page. Colours by value use
// the "ink" scale, from the knowledge base's theme.
//
// A site build copies src/core/ and this file into its Quartz checkout and
// adds remarkQuickPlot to Quartz's markdown plugins; Quartz provides
// unist-util-visit.

import { visit } from "unist-util-visit"
import { type Problem, renderPlot } from "../core/index.ts"

interface CodeNode {
  type: string
  lang?: string | null
  value: string
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** "Line 2: …", with the expression and a caret under the problem when it's a typing mistake. */
function problemHtml(problem: Problem, cls: string): string {
  const caret = problem.detail ? `<pre>${esc(problem.detail.text)}\n${" ".repeat(problem.detail.position)}^</pre>` : ""
  return `<div class="${cls}"><div>${esc(`Line ${problem.line}: ${problem.message}`)}</div>${caret}</div>`
}

export function plotHtml(source: string): { html: string; errors: string[] } {
  // Quartz pages are light unless its theme script says dark, so don't fall
  // back to the system setting the way a plain page would.
  const result = renderPlot(source, { followSystemTheme: false, gradient: "ink" })
  if (!result.ok) {
    return { html: `<div class="quick-plot">${problemHtml(result, "quick-plot-error")}</div>`, errors: [`Line ${result.line}: ${result.message}`] }
  }
  // Lines left out show under the plot. Notes are hints for the writer (how
  // loose input was read), so they show in Obsidian but not on the page.
  const left = result.errors.map((p) => problemHtml(p, "quick-plot-error quick-plot-line-error")).join("")
  return { html: `<div class="quick-plot">${result.svg}${left}</div>`, errors: result.errors.map((p) => `Line ${p.line}: ${p.message}`) }
}

export function remarkQuickPlot() {
  return (tree: any, file: any) => {
    visit(tree, "code", (node: CodeNode) => {
      if (node.lang !== "plot") return
      const { html, errors } = plotHtml(node.value)
      for (const error of errors) console.warn(`Quick Plot: ${file.data?.slug ?? file.path}: ${error}`)
      const replaced = node as unknown as { type: string; value: string; lang?: unknown; meta?: unknown }
      replaced.type = "html"
      replaced.value = html
      delete replaced.lang
      delete replaced.meta
    })
  }
}
