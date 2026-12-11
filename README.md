# Quick Plot

An Obsidian plugin that draws plots, from 2D curves to 3D surfaces and vector
fields, from math written the way you'd write it by hand. Put an expression
in a `plot` code block:

````markdown
```plot
x^2x
```
````

and the note shows a static SVG plot. The legend shows how the input was read
(here `x²·x`), so an ambiguous input is easy to spot.

The same code also draws `plot` blocks on a [Quartz](https://quartz.jzhao.xyz/)
site when it's built, so notes look the same in Obsidian and on the web.

**NOTE: All code here is AI generated and vibe coded by Opus 5.5. There may be errors.**

## Writing plots

See the **[user guide](docs/usage.md)** for everything a `plot` block can
contain: expressions, several curves, names and parameters, functions used
in other lines like `g(x) = 2 f(x)`, conditions like `x^2 for x > 3`, Dirac
impulses drawn as arrows, shaded areas, labelled points and vertical or
horizontal lines, derivatives, tangent lines and Riemann sums, discrete-time
stem plots, complex numbers and log axes for Bode plots, parametric and polar
curves, implicit curves like `x^2 + y^2 = 1`, LaTeX in labels, 3D surfaces
like `z = x^2 - y^2`, contour maps, transfer functions over the s-plane with
their poles and zeros, 3D parametric curves and surfaces, vector fields like
`\vec{F}(x, y) = -y \hat{x} + x \hat{y}`, and options such as ranges, axis
labels, titles and the 3D viewing angle. Copy the guide into your vault and
every example in it renders live.

A quick taste:

````markdown
```plot
y = e^-t sin(4t) for t >= 0
x: -1 to 6
xlabel: time (s)
ylabel: amplitude
```
````

## Install in Obsidian

### With BRAT (recommended)

[BRAT](https://github.com/TfTHacker/obsidian42-brat) installs plugins from
GitHub releases and keeps them up to date. Install BRAT from Obsidian's
community plugins, then run **BRAT: Add a beta plugin for testing** and enter
`bkelldog/obsidian-quick-plot`. BRAT installs the latest release and updates
it when a new one is published.

### From a release, by hand

Download `main.js`, `manifest.json` and `styles.css` from the
[latest release](../../releases/latest), put them in
`<vault>/.obsidian/plugins/quick-plot/`, then in Obsidian open
Settings → Community plugins, turn on community plugins if needed, and enable
**Quick Plot**.

### From source

```bash
npm install
npm run build
npm run install-plugin -- /path/to/your/vault
```

`npm run build` writes the finished plugin to `build/`: `main.js`,
`manifest.json` and `styles.css`. Those three files are all Obsidian needs.
`install-plugin` copies them into `<vault>/.obsidian/plugins/quick-plot/`.
After changing the code, run both again, then reload Obsidian (or turn the
plugin off and on). For live development, `npm run dev` rebuilds `build/` on
every change.

## Install on a Quartz site

The `quartz/` folder is a Quartz 5 plugin, already built, so Quartz installs
it straight from this repository. Add it to the `plugins:` list in
`quartz.config.yaml`, first among the transformers:

```yaml
plugins:
  - source:
      repo: github:bkelldog/obsidian-quick-plot
      subdir: quartz
      ref: 0.2.0          # a release tag, so the site changes only when you move it
      name: quick-plot
    enabled: true
    options:
      gradient: ink       # or viridis, the default
```

It draws every `plot` block as static SVG when the site is built and adds the
few styles plots need, using Quartz's theme colours. The `gradient` option
picks the scale for colouring by value (a single surface, contour lines, a
vector field's arrows): `viridis`, as in Obsidian, or `ink`, from the
knowledge base's theme.

To use the remark plugin some other way, `quartz/dist/index.js` also exports
`remarkQuickPlot` and `plotHtml`.

## Development

```bash
npm test          # parser, extraction, sampling, rendering
npm run samples   # renders test/out/index.html, light and dark, to check by eye
npm run typecheck
```

`npm run build` builds both plugins: the Obsidian one into `build/`, and the
Quartz one into `quartz/dist/`. Commit `quartz/dist/` with your source
changes, since that's what Quartz installs.

Every push and pull request runs the typecheck, the tests and the build on
GitHub Actions (`.github/workflows/ci.yml`), and fails if the committed
`quartz/dist/` doesn't match the source.

## Releasing

Releases are made from version tags:

```bash
npm version 0.2.0    # or: npm version patch / minor
git push --follow-tags
```

`npm version` sets the version in `package.json`, `manifest.json`,
`quartz/package.json` and `versions.json`, commits, and tags the commit
`0.2.0` (no leading `v`, as Obsidian expects). Pushing the tag runs
`.github/workflows/release.yml`, which checks the tag matches every version,
runs the tests, builds, and publishes a GitHub release with `main.js`,
`manifest.json` and `styles.css` attached. BRAT picks up the release; a
Quartz site picks it up when its `ref:` is moved to the new tag. If `minAppVersion` changes, change it in `manifest.json` before
running `npm version`.

## How it works

```
plot block ─► extract ─► normalize + parse ─► compile ─► sample ─► SVG
             lines →      LaTeX/Unicode →      tree →     curves,   string
             options,     plain math →         function   grids,
             labels,      tree                            arrows
             conditions
```

Everything that turns a block into SVG is in `src/core/`, which has no
Obsidian or DOM code, so `renderPlot` runs in Obsidian (`src/main.ts`) and in
Node when a Quartz site is built (`src/quartz/plugin.ts`). See
**[how the code is laid out](docs/architecture.md)** for a map of every file,
by folder, with what each one does.

### Extending it

- **A new function:** add it to `FUNCTIONS` in `src/core/math/builtins.ts`.
  The tokenizer, parser and evaluator pick it up.
- **A new input form** (more LaTeX, other symbols):
  `src/core/parse/normalize.ts`.
- **A new option:** `OPTION_KEYS` and its parser in
  `src/core/extract/options.ts`, then use it where the plot is drawn
  (`src/core/plot2d/` or `src/core/plot3d/`).
- **Another output engine** (interactive plots, other renderers): everything
  up to `sample` is engine-neutral; add a renderer beside `svg2d/` and choose
  it in `renderPlot`.

## License

[MIT](LICENSE)
