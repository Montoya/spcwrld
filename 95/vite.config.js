import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import project from '../vite.config.js'

const root = fileURLToPath(new URL('.', import.meta.url))
const repository = resolve(root, '..')
const publicDir = resolve(repository, 'public')

function credits() {
  const read = file => readFileSync(resolve(repository, file), 'utf8')
  const { dependencies } = JSON.parse(read('package.json'))
  return [
    read('NOTICE.txt').replace('Space World ’96', 'Space World ’95'),
    'Project software — LICENSE\n\n' + read('LICENSE'),
    ...Object.keys(dependencies).map(name => name + '\n\n' + read('node_modules/' + name + '/LICENSE')),
    read('95/notes.md'),
  ].join('\n' + '='.repeat(72) + '\n\n')
}

function notices() {
  return {
    name: 'space-world-95-credits',
    configureServer(server) {
      const handle = (_request, response) => {
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end(credits())
      }
      server.middlewares.use('/95/NOTICE.txt', handle)
      server.middlewares.use('/NOTICE.txt', handle)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'NOTICE.txt', source: credits() })
    },
  }
}

// Leave the 1996 demos, reels, screenshots and research library out of
// this build. The catalogue images are handled by Vite in printing.js.
function exhibits() {
  return {
    name: 'space-world-95-exhibits',
    config(config) {
      // Reuse the shared Three.js chunks for web builds only.
      if (!config.build?.rollupOptions?.output?.inlineDynamicImports) return { build: project.build }
    },
    generateBundle() {
      const files = ['audio/trade-show.mp3', 'audio/trade-show-mobile.mp3']
      const signs = ['n64.jpg','human.jpg','acclaim.jpg','capcom.svg','sfc.svg',
        'sfc-mark.svg','nintendo.svg','n64-word.svg','imagineer.svg','konami-word.svg','hudson-sign.svg']
      const redraws = ['jss','culture','athena','banpresto-jp','bottom-up','epoch',
        'kemco','jwing','tomy-header','enix','compile-word','sammy','victor','ascii',
        'koei','coconuts','bandai']
      files.push(...signs.map(name => 'signs/'+name),
        ...redraws.map(name => 'signs/redrawn/'+name+'.webp'))
      for (const fileName of files) {
        const source = readFileSync(resolve(publicDir, fileName))
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
  }
}

// From the project root, run npx vite build --config 95/vite.config.js
// and mount the contents of 95/dist at /95/.
export default defineConfig({
  root,
  publicDir,
  base: '/95/',
  cacheDir: resolve(repository, 'node_modules/.vite-95'),
  server: {
    port: 5195,
    strictPort: true,
    // The 95/ package uses the parent project's engine, dependencies and assets.
    fs: { allow: [repository] },
  },
  preview: { port: 4195, strictPort: true },
  build: {
    target: 'es2022',
    copyPublicDir: false,
  },
  plugins: [exhibits(), notices()],
})
