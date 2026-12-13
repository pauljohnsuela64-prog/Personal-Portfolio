import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { build } from 'vite'

// Keep the server bundle out of the public output. Only the rendered HTML ships.
await build({
  publicDir: false,
  build: {
    ssr: 'src/App.tsx',
    outDir: 'node_modules/.cosmos-render',
    rollupOptions: { output: { entryFileNames: 'app.mjs' } },
  },
})
const { default: App } = await import('../node_modules/.cosmos-render/app.mjs')
const html = await readFile('dist/index.html', 'utf8')
const root = '<div id="root"></div>'
if (!html.includes(root)) throw new Error('Missing portfolio root in built HTML')
const content = renderToString(createElement(App))
await writeFile('dist/index.html', html.replace(root, () => `<div id="root">${content}</div>`))
