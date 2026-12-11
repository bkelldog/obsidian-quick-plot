// Builds the plugin into build/: main.js, bundled from src/main.ts, plus
// manifest.json and styles.css. Those three files are the whole plugin; copy
// them into <vault>/.obsidian/plugins/quick-plot/. `--watch` rebuilds on change.
import esbuild from "esbuild"
import fs from "node:fs"

const OUT_DIR = "build"
const watch = process.argv.includes("--watch")

// Copies the plugin's other files next to main.js after every build.
const copyAssets = {
  name: "copy-assets",
  setup(build) {
    build.onEnd(() => {
      for (const file of ["manifest.json", "styles.css"]) fs.copyFileSync(file, `${OUT_DIR}/${file}`)
    })
  },
}

fs.rmSync(OUT_DIR, { recursive: true, force: true })
fs.mkdirSync(OUT_DIR)

const ctx = await esbuild.context({
  entryPoints: ["src/main.ts"],
  bundle: true,
  outfile: `${OUT_DIR}/main.js`,
  format: "cjs",
  platform: "browser",
  target: "es2022",
  external: ["obsidian", "electron", "@codemirror/*", "@lezer/*"],
  sourcemap: watch ? "inline" : false,
  logLevel: "info",
  plugins: [copyAssets],
})

if (watch) await ctx.watch()
else {
  await ctx.rebuild()
  await ctx.dispose()
}
