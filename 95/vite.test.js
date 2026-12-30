import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { resolveConfig } from 'vite'

const root = resolve(fileURLToPath(new URL('.', import.meta.url)))
const repository = resolve(root, '..')
const configFile = resolve(root, 'vite.config.js')

test('npm in 95 resolves the 1995 package and Vite entry, with access to shared engine files', async () => {
  assert.equal(execFileSync('npm', ['prefix'], { cwd: root, encoding: 'utf8' }).trim(), root)
  const config = await resolveConfig({ configFile }, 'serve')
  assert.equal(config.root, root)
  assert.equal(config.base, '/95/')
  assert.equal(config.server.port, 5195)
  assert.equal(config.server.strictPort, true)
  assert.equal(config.publicDir, resolve(repository, 'public'))
  assert.ok(config.server.fs.allow.includes(repository))
  assert.match(readFileSync(resolve(config.root, 'index.html'), 'utf8'), /<title>Famicom Space World ’95/)
})

test('1995 notices resolve from shared files regardless of npm working directory', async () => {
  const config = await resolveConfig({ configFile }, 'serve')
  const routes = new Map()
  config.plugins.find(plugin => plugin.name === 'space-world-95-credits')
    .configureServer({ middlewares: { use(path, handle) { routes.set(path, handle) } } })
  let content
  routes.get('/95/NOTICE.txt')({}, { setHeader() {}, end(value) { content = value } })
  assert.match(content, /Space World ’95/)
  assert.match(content, /Reconstruction notes/)
  assert.match(content, /Project software — LICENSE/)
  assert.match(content, /three/)
})
