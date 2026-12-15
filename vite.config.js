import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Keep the root MIT license verbatim. Distribute it alongside its scope
// and the notices for the libraries, icons and fonts shipped to browsers.
function licenseNotices(root) {
  const read = (file) => readFileSync(resolve(root, file), 'utf8')
  const { dependencies } = JSON.parse(read('package.json'))
  const sections = [read('NOTICE.txt'), 'Project software — LICENSE\n\n' + read('LICENSE')]
  for (const name of Object.keys(dependencies)) {
    sections.push(name + '\n\n' + read('node_modules/' + name + '/LICENSE'))
  }
  return sections.join('\n' + '='.repeat(72) + '\n\n')
}

export default {
  // Cache the engine separately across changes to exhibits and recordings.
  // Both modules are statically preloaded for the first view of the hall.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) {
            return id.endsWith('/three.core.js') ? 'three-core' : 'three-renderer'
          }
        },
      },
    },
  },
  plugins: [{
    name: 'license-notices',
    configureServer(server) {
      server.middlewares.use('/NOTICE.txt', (_request, response) => {
        response.setHeader('Content-Type', 'text/plain; charset=utf-8')
        response.end(licenseNotices(server.config.root))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'NOTICE.txt', source: licenseNotices(process.cwd()) })
    },
  }],
}
