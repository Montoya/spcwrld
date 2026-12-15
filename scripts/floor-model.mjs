import { createWorld } from '../src/world.js'

// Build the actual exhibition for spatial checks and the printed directory.
// Textures need a canvas at setup time but no GPU work is done in Node.
export function loadFloor() {
  const ctx = new Proxy({}, { get: (target, key) => target[key] || (() => ctx) })
  ctx.getImageData = () => ({ data: [] })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  try {
    return createWorld()
  } finally {
    delete globalThis.document
  }
}
