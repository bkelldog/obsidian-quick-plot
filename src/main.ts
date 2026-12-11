// Quick Plot: draws ```plot code blocks as static SVG plots.
//
//   ```plot
//   x^2x
//   sin x / x
//   x: -2pi to 2pi
//   ```

import { Plugin } from "obsidian"
import { type Problem, renderPlot } from "./core/index.ts"

export default class QuickPlotPlugin extends Plugin {
  async onload() {
    this.registerMarkdownCodeBlockProcessor("plot", (source, el) => {
      const box = el.createDiv({ cls: "quick-plot" })
      const result = renderPlot(source)

      if (!result.ok) {
        showProblem(box.createDiv({ cls: "quick-plot-error" }), result)
        return
      }

      // The SVG is built by the plugin from parsed numbers, with all text escaped.
      const doc = new DOMParser().parseFromString(result.svg, "image/svg+xml")
      box.appendChild(document.importNode(doc.documentElement, true))

      // Lines left out of the plot, then hints about how loose input was read.
      for (const problem of result.errors) showProblem(box.createDiv({ cls: "quick-plot-error quick-plot-line-error" }), problem)
      for (const note of result.notes) box.createDiv({ cls: "quick-plot-note", text: note })
    })
  }
}

/** "Line 2: …", with the expression and a caret under the problem when it's a typing mistake. */
function showProblem(el: HTMLElement, problem: Problem) {
  el.createDiv({ text: `Line ${problem.line}: ${problem.message}` })
  if (problem.detail) {
    const { text, position } = problem.detail
    el.createEl("pre", { text: `${text}\n${" ".repeat(position)}^` })
  }
}
