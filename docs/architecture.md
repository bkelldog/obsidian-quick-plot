# Quick Plot: how the code is laid out

Everything that turns a ```plot block into an SVG is in `src/core/`. It touches neither the DOM nor Obsidian, so the same code runs in the Obsidian plugin (`src/main.ts`) and when a Quartz site is built (`src/quartz/plugin.ts`). Each file opens with a comment saying what it's for; this page gathers those comments into one map.

A block goes through these stages:

```
text ─extract/──▶ PlotSpec ─plot2d/──▶ curves, areas, marks ─svg2d/──▶ SVG
        │ parse/, math/          └─plot3d/──▶ faces, lines, markers ──▶ SVG
        └ one line at a time; a line that fails is set aside as a problem
```

## The entry point: `src/core/`

`renderPlot` reads a block, routes it to the 2D, contour-map or 3D renderer, and returns the SVG with any lines it had to leave out.

| File | What it does |
|---|---|
| `errors.ts` | Problems on single lines of a plot block. A line that can't be read or drawn is set aside, and the rest of the plot is drawn without it; the problems are shown under the plot. |
| `index.ts` | `renderPlot`: the whole pipeline, from a plot block's text to an SVG string, routed to the 2D, contour-map or 3D renderer. |

## Reading math: `src/core/parse/`

Text to expression trees: normalise LaTeX and Unicode, split into tokens, parse, and print trees back as readable math.

| File | What it does |
|---|---|
| `condition.ts` | Conditions that limit where a curve is drawn, like `x^2 for x > 3` or `{x > 3}`: splitting them off a line, parsing them, and working out their bounds. |
| `normalize.ts` | Rewrites math as people type or paste it (LaTeX, Unicode symbols, Python's **) into the plain syntax the parser reads: x^2, sqrt(x), pi, *, /. Implicit multiplication is left alone; the parser handles it. |
| `parser.ts` | Parses plain math (after normalizeMath) into a tree, forgiving in the ways people write math by hand: implicit multiplication, functions without parentheses, `sin^2 x`, missing closing brackets, derivatives like `f'(x)`. |
| `pretty.ts` | Turns a tree back into readable math (x²·x, sin(2x), e⁻ᵗ), so the plot can show how its input was read. |
| `tokenizer.ts` | Splits normalised math into tokens: numbers, names, operators and brackets. Runs of letters are split into known names and single-letter variables, so xsinx reads as x sin x; subscripts and primes attach to the name before them. |

## Working with expressions: `src/core/math/`

Trees and what can be done with them: evaluate (real and complex), differentiate, find impulses, find roots, poles and zeros.

| File | What it does |
|---|---|
| `ast.ts` | The parsed form of one expression. The parser builds it, the evaluator compiles it, and the pretty-printer turns it back into readable text. |
| `builtins.ts` | The functions, constants and variable names the parser knows. To support a new function, add it to FUNCTIONS; the lexer, parser and evaluator pick it up. |
| `complex.ts` | Complex arithmetic, for expressions that use the imaginary unit j (or i), like \|1/(1 + j omega)\|. Such a tree is evaluated on pairs [re, im]; a plot needs a real value, so the result must come out real, as it does through abs, arg, Re, Im or dB. |
| `diff.ts` | Symbolic derivatives, for f'(x) and tangent lines. The result is a tree like any other, so a derivative is sampled, styled and checked the same way. Jumps differentiate to impulses, as in a signals course: u'(t) = δ(t). |
| `evaluate.ts` | Compiles a tree into a plain JavaScript function of its variables. No eval: the tree becomes nested closures, which is fast enough for sampling. |
| `imaginary.ts` | Which letters are the imaginary unit. j (or i) is the imaginary unit unless it's given a value or named in var:; this turns the free ones into the constant the complex evaluator knows. |
| `impulse.ts` | Dirac impulses, written \dirac(t) or dirac(t). An impulse has no value to sample, so a curve is split into its ordinary part and its impulses, and each impulse is drawn as an arrow whose height is its weight. |
| `poles.ts` | The poles and zeros of a transfer function H, found in the part of the s-plane on show: zeros are where H is 0, poles where 1/H is. |
| `roots.ts` | Roots of a complex function in a rectangle of the complex plane, for the poles and zeros of a transfer function: zeros of H are its roots, and poles are the roots of 1/H. |

## Reading a plot block: `src/core/extract/`

A whole block to a `PlotSpec`: each line is a curve, parameter, annotation or option. `extract.ts` runs the phases in order.

| File | What it does |
|---|---|
| `annotations.ts` | Lines that add to a plot rather than drawing a curve: fill, riemann, tangent, point, label, vline and hline. Their positions are worked out once every parameter is known. |
| `expressions.ts` | Parsing one expression or variable name from a line, with errors that point at the line, and showing a variable's name as it's printed. |
| `extract.ts` | Reads a whole plot block into a `PlotSpec`, in named phases: read lines, finish expressions, choose the variables, keep 2D-only things out of 3D, then resolve tangents, paths, conditions, ranges, fills and marks. The header lists every kind of line. |
| `fields.ts` | Vector fields, drawn as arrows, read only when a line asks for one: with a keyword (`field`, `vector field`, `quiver`) or an arrow over the name (`\vec{F}(x, y)`, `\vec{F(x, y)}`, `\vec F`). Components as a tuple, angle brackets, a matrix or unit vectors (`-y \hat{x} + x \hat{y}`); two make a 2D field and three a 3D one. |
| `functions.ts` | Functions defined in the block, like f(x) = x^2: found before any line is read, so lines may use functions defined below them, then filled in wherever they're called, derivatives included. |
| `options.ts` | Options, the "key: value" lines: title, labels, grid, legend, colours, thickness, the 3D view and resolution, axis scales, and contours. |
| `paths.ts` | Parametric and polar curves, in 2D and 3D: which variables they run along, and over what range. |
| `ranges.ts` | Axis ranges, from x:, y: and z: lines, in their many spellings. |
| `spec.ts` | What the extraction layer produces: a PlotSpec, everything a plot block asks for, with every expression parsed into a tree. Also the error type that carries the line a problem is on. |
| `splane.ts` | Transfer functions over the s-plane. H(s) = 1/(s + 1) is drawn as the surface \|H(σ + jω)\| over σ and ω, the way a Laplace transform is pictured. |
| `statements.ts` | One statement: a curve (with an optional label, condition and style), a parameter like a = 2, a parametric or polar curve, a 3D parametric curve or surface, or an implicit curve like x^2 + y^2 = 1. |
| `tangent.ts` | The tangent line to a curve at a point, from its exact derivative. |
| `text.ts` | Splitting a line's text before any math is parsed: statements at ;, items at commas, quoted labels, (a, b) pairs and point lists. Brackets and quotes are respected, so f(x, y) or "a, b" stay whole. |
| `variables.ts` | Choosing the input variables: the x-axis variable, and for a 3D plot the second one, from what the curves use and what's given a value. |

## Sampling: `src/core/sample/`

Functions to points: curves (with adaptive refinement and jump dots) and grids traced by marching squares for contours.

| File | What it does |
|---|---|
| `arrows.ts` | A vector field's arrows, in 2D or 3D: one per cell of a grid over the plot, pointing along the vector. Lengths are measured in cells, so the longest arrow nearly fills one; a few outsized vectors are cut short so the rest don't shrink to dots; with `arrows: equal` every arrow is one length. |
| `adaptive.ts` | Adds samples where a curve bends, so narrow peaks and fast wiggles like sin(1/x) come out smooth without sampling the whole range finely. |
| `contour.ts` | Contour lines by marching squares: where a function of two variables crosses a level, traced across a grid of its values and joined into lines. The same tracing draws implicit curves, like x^2 + y^2 = 1, as the level 0 of lhs − rhs. |
| `jumps.ts` | Dots where a curve jumps or has a hole, as a textbook draws them, and the helper that places a jump found by bisection at the simplest nearby number. |
| `sample.ts` | Samples a function into drawable pieces. A piece ends wherever the function is undefined (sqrt of a negative) or jumps (a step, tan's asymptotes), so no false vertical lines are drawn across a discontinuity. Samples are spread evenly, then added where the curve bends (adaptive.ts). |

## Styling: `src/core/style/`

Curve styles, colours for light and dark pages, height colours, tick values, and math in labels.

| File | What it does |
|---|---|
| `color.ts` | Colour for light and dark pages: each curve colour is adjusted for contrast against the page in each theme, and a small stylesheet switches between the two with Obsidian's and Quartz's theme markers. |
| `heightmap.ts` | Colours by value, for a single surface, contour lines and a vector field's arrows. Two scales: viridis, violet to yellow, the default; and ink, from the knowledge base's theme (tan, red, orange on light pages; gray, red, cream on dark ones), which the Quartz adapter asks for with `renderPlot`'s `gradient` option. |
| `rich.ts` | Math in titles, axis labels, legends and point labels, drawn as SVG text: subscripts, superscripts, Greek letters and LaTeX symbols. |
| `style.ts` | Curve styles, written in square brackets at the end of a line: colour, thickness, dashes, `[stem]`. |
| `ticks.ts` | Picks round tick values (1, 2 or 5 × 10ⁿ apart, multiples of π, or powers of 10 on a log axis) and formats their labels. |

## 2D plots: `src/core/plot2d/`

A spec to a 2D drawing: one file per kind of thing drawn, all in axis space, handed to `svg2d`.

| File | What it does |
|---|---|
| `axes.ts` | Choosing a 2D plot's axes: the x range before anything is sampled, and the y range from everything drawn. Shapes drawn alone (parametric curves and equations) get axes that fit them, a unit as long across as up. |
| `context.ts` | What every part of a 2D plot is drawn with: the spec, the axis scales, and the x range in values. |
| `contour-map.ts` | A surface z = f(x, y) drawn flat, as a contour map: a line at each of about ten round heights, coloured by height and labelled with its value. Asked for with "contour: map". Over the s-plane, poles and zeros are marked. |
| `fields.ts` | Vector fields in the plane, drawn as arrows over the final axes. A field alone is coloured by the size of its vectors, on the same scale as a surface; given a colour, or beside other fields, it's one colour. |
| `fills.ts` | Shading: the area under a curve or between two, split by sign so area below the x-axis gets its own colour, and Riemann sums as rectangles. |
| `implicit.ts` | Implicit curves, like x^2 + y^2 = 1: traced where lhs − rhs crosses 0 on a fine grid over the plot, by marching squares (sample/contour.ts). |
| `marks.ts` | Points, labels and vertical and horizontal lines, placed in axis space. |
| `palette.ts` | Which colour each curve and shaded area gets. |
| `paths.ts` | Parametric and polar curves in 2D: sampled along their variable, broken where they're undefined. |
| `plot2d.ts` | Draws a 2D plot: curves, discrete signals, parametric curves, equations, shading and marks, worked out in axis space and handed to the SVG renderer. Anything that fails on its line is noted as a problem and left out. |
| `ranges.ts` | Fitting the axes to what's drawn: default ranges, fitting values while ignoring asymptotes' tails, widening for marks, and keeping shapes round. |
| `scale.ts` | Linear and log axes. Everything is drawn in axis space, where a log axis holds log₁₀ of the value, so the drawing code stays linear. |
| `series.ts` | One curve y = f(x) as drawn: sampled into pieces, with impulse arrows, dots at jumps and at the ends of a condition, or as stems for a discrete signal. |
| `splane.ts` | Poles and zeros of a transfer function, marked on a flat s-plane: a cross at each pole and a hollow circle at each zero, as in a pole-zero plot. |

## 2D SVG: `src/core/svg2d/`

The drawing to SVG, layer by layer, under a shared layout (`layout.ts`).

| File | What it does |
|---|---|
| `annotations.ts` | Points, labels, crosses for poles, and the labels of vertical and horizontal lines. |
| `areas.ts` | Shaded areas: each run of [x, top, bottom] closed into a polygon, filled lightly in its colour, and outlined for a Riemann sum's rectangles. |
| `arrows.ts` | A vector field's arrows: a shaft from each point and a filled head at the tip, sized in pixels so heads look the same on any axes. All of a curve's shafts are one path and all its heads another, to keep the SVG small. |
| `axes.ts` | The plot's frame: grid lines, the lines through zero, the border, tick marks and their labels, the axis labels and the title. |
| `curves.ts` | Curves: their lines, impulse arrows and stems, then the dots that go on top: stem heads, and dots at jumps and at the ends of a condition. Each curve's colour comes from its class, qp-s0, qp-s1, …; the color attribute is the fallback without the stylesheet. |
| `impulses.ts` | Arrows from 0 to each impulse's weight, as in a textbook, with the weight written beside the head when it isn't 1. |
| `layout.ts` | Where things go on a 2D plot: the plot area, leaving room for tick labels, axis labels and the title, and the mapping from axis space to pixels. |
| `legend.ts` | The legend: a key and label for each curve listed, in whichever corner of the plot the curves pass through least. |
| `svg.ts` | Draws a 2D plot as a standalone SVG string, layer by layer: shading, the frame and grid, lines, curves, dots, marks and the legend. Axes and text use currentColor, so the plot follows the light or dark theme of the page around it; text inherits the page's font. Each colour has a light and a dark version, switched by a small stylesheet inside the SVG. |
| `types.ts` | What the 2D SVG renderer draws: curves, shaded areas and annotations, in axis space, with their colours and line styles. |
| `util.ts` | Shared by the SVG renderers: the plot's size and font, escaping and rounding, and the page background colour. |

## 3D plots: `src/core/plot3d/`

A spec to a 3D scene of faces, lines and markers, painted back to front inside a box.

| File | What it does |
|---|---|
| `box.ts` | The box a 3D plot sits in: its back walls and floor, with grid lines, and ticks and labels along the front edges of the floor and a side edge. |
| `camera.ts` | The view of a 3D plot. Data points go into box coordinates, where x and y run from -0.5 to 0.5 and z over BOX_HEIGHT, then are projected straight onto the screen (no perspective) from the view's elevation and azimuth, scaled to fit the box in the space left for it. |
| `clip.ts` | Cutting polygons and segments, in data coordinates: to the box, at a height, or where one surface passes through another. |
| `fields.ts` | Vector fields in space, drawn as arrows through the box: a shaft through each point and a flat head turned to face the viewer, painted with the rest of the scene so a surface in front hides the arrows behind it. |
| `floor.ts` | Contour lines under a surface, drawn on the floor of the box and coloured by height, for "contour: floor". They're painted with the surface, so the surface hides the parts of them it passes over. |
| `legend.ts` | The legend of a 3D plot, above the box: a swatch for each surface, a line for each curve and an arrow for each vector field. |
| `mesh.ts` | A surface z = f(x, y) as shaded faces: steep cells split finer, faces across a pole or hole dropped, faces cut where another surface crosses, and everything cut to the box. |
| `parametric.ts` | 3D parametric curves, (x(t), y(t), z(t)), drawn as lines, and surfaces, (x(u, v), y(u, v), z(u, v)), drawn as shaded faces, like a sphere or a torus. Sampled before the box is known, since they may set its size. |
| `plot3d.ts` | Draws a 3D plot: surfaces z = f(x, y), 3D parametric curves and surfaces, vector fields, contours on the floor, and over the s-plane, poles, zeros and the jω-axis. Everything becomes faces, lines and markers in one scene, painted back to front (scene.ts). |
| `scene.ts` | What a 3D plot is drawn from: faces, lines and markers in box coordinates, painted back to front together, so a curve behind a surface is hidden by it and one in front isn't. A line or face may carry a colour for dark pages, switched in by a small stylesheet under Obsidian's and Quartz's dark-theme markers. |
| `shading.ts` | Colouring a face: its surface's colour, or a colour by height, shaded by a light above and to one side so the surface's shape shows. |
| `splane.ts` | A transfer function over the s-plane in 3D: its poles (×) and zeros (○) marked on the floor, a dashed line rising from each pole, and the jω-axis, σ = 0, traced along the surface: the frequency response \|H(jω)\|. |
| `svg3d.ts` | Assembles a 3D plot's SVG: the title and legend at the top, then the box's walls, the scene of surfaces, curves and markers, and the axes. |
| `vec.ts` | 3D vectors for the 3D renderer. |

## The Quartz plugin: `src/quartz/`

Built by `npm run build` into `quartz/dist/`, which is committed: `quartz/` is the package a Quartz site installs from this repo, with its manifest in `quartz/package.json`.

| File | What it does |
|---|---|
| `plugin.ts` | The Quartz transformer: adds the remark plugin with the site's options (`gradient`) and the styles plots need, in Quartz's theme colours. |
| `remark.ts` | The remark plugin: draws ```plot code blocks as static SVG when a Quartz site is built, replacing each block with raw HTML and reporting bad lines to the build log. |

## Tests

`test/*.test.ts`, one file per area, run with `npm test`. `npm run samples` draws a page of example plots, in light and dark, at `test/out/index.html`.
