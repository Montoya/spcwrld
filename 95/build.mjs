// Optional single-file edition. Run node 95/build.mjs from the repository
// root. Leave the regular web build in 95/dist untouched.
import { mkdirSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

// The shared engine constructs signage and audio paths at runtime. Wrap
// complete BASE_URL + path expressions before Vite replaces import.meta.
// This keeps the ordinary loader and the 1996 edition unchanged.
function localFiles() {
  return {
    name: 'space-world-95-local-files',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('.js') || !code.includes('BASE_URL')) return
      const edits = []
      function visit(node) {
        if (node.type === 'BinaryExpression' && node.operator === '+' &&
            /^\(?import\.meta\.env\??\.BASE_URL\b/.test(code.slice(node.start, node.end))) {
          edits.push(node)
          return
        }
        for (const field of Object.values(node)) {
          if (Array.isArray(field)) {
            for (const item of field) if (item?.type) visit(item)
          } else if (field?.type) visit(field)
        }
      }
      visit(this.parse(code))
      if (!edits.length) return
      for (const {start, end} of edits.sort((a,b) => b.start-a.start)) {
        code = code.slice(0,start) + 'local95(' + code.slice(start,end) + ')' + code.slice(end)
      }
      return { code, map: null }
    },
  }
}

const { output } = await build({
  configFile: fileURLToPath(new URL('vite.config.js', import.meta.url)),
  plugins: [localFiles()],
  build: {
    write: false,
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})

const types = {
  '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4':'video/mp4',
}
const files = {}
let html, script, style, notice
for (const part of output) {
  if (part.type === 'chunk') script = part.code
  else if (part.fileName === 'index.html') html = part.source
  else if (part.fileName === 'NOTICE.txt') notice = part.source
  else if (part.fileName.endsWith('.css')) style = part.source
  else {
    const mime = types[extname(part.fileName)]
    if (!mime) throw Error('Unexpected asset in single-file build: ' + part.fileName)
    files['/95/' + part.fileName] = 'data:' + mime + ';base64,' + Buffer.from(part.source).toString('base64')
  }
}
if (!html || !script || !style || !notice) throw Error('Expected HTML, JavaScript, CSS and licence notices')

// Blob links allow a separate readable notices page even under file://.
// MP3 data URLs work with the engine's regular fetch/decodeAudioData path.
const setup = `
const files95 = ${JSON.stringify(files)}
files95['/95/NOTICE.txt'] = URL.createObjectURL(new Blob([${JSON.stringify(notice)}], { type: 'text/plain;charset=utf-8' }))
const local95 = path => files95[path] ?? path
for (const link of document.querySelectorAll('a[href$="NOTICE.txt"]')) link.href = files95['/95/NOTICE.txt']
`
html = html
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/, () => '<style>' + style + '</style>')
  .replace(/<script\b[^>]*type="module"[^>]*src="[^"]+"[^>]*><\/script>/,
    () => '<script type="module">' + (setup + script).replaceAll(/<\/script/gi, '<\\/script') + '</script>')
if (!html.includes('<style>') || !html.includes('const files95 = ')) throw Error('Failed to inline the web build')

mkdirSync(new URL('dist/', import.meta.url), { recursive: true })
writeFileSync(new URL('dist/visit.html', import.meta.url), html)
console.log('Created 95/dist/visit.html')
