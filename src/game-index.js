import { pathFor } from './displays.js'
import { matches, systems } from './lineup.js'
import { gallery } from './gallery.js'

// The directory lives in the map dialog, keeping the first-person view clear.
export function gameIndex(container, games, visit) {
  const labels = { all: 'All', ...systems }
  container.innerHTML = `
  <p class="note">Choose a title to visit its display. Some placements rely on the printed guide alone.</p>
  <div class="catalogue-controls">
    <input type="search" aria-label="Find a game or publisher" placeholder="Find a game or publisher" autocomplete="off" enterkeyhint="search">
    <div class="filters" role="group" aria-label="Filter by system">
      ${Object.entries(labels)
        .map(
          ([id, name]) =>
            `<button data-system="${id}" aria-pressed="${
              id === 'all'
            }" aria-label="${name}"><b>${name}</b><i aria-hidden="true">${
              { all: 'All', n64: 'N64', sfc: 'SFC', gb: 'GB' }[id]
            }</i> <span>${
              id === 'all' ? games.length : games.filter((game) => game.system === id).length
            }</span></button>`
        )
        .join('')}
    </div>
  </div>
  <div class="catalogue-results"><span role="status"></span>
    <button type="button" data-guidebook aria-haspopup="dialog">View 1996 catalogue</button>
  </div>
  <div class="catalogue-grid"></div>
  <p class="note" data-no-results hidden>Try another title or choose All to check every system.</p>`
  gallery(container.querySelector('[data-guidebook]'), { key: 'catalogue' })
  const search = container.querySelector('input')
  const result = container.querySelector('[role=status]')
  const empty = container.querySelector('[data-no-results]')
  const grid = container.querySelector('.catalogue-grid')
  const filters = container.querySelectorAll('[data-system]')
  let filter = 'all'
  for (const game of games) {
    const card = document.createElement('button')
    card.dataset.game = game.slug
    card.innerHTML = `<img alt="" loading="lazy" decoding="async" width="68" height="51" src="${pathFor(game.still)}">
    <span><b>${game.name}</b><span class="where">${game.location}</span>
      <small>${systems[game.system]} · ${game.video ? 'Video preview' : 'Demo station'}${
      game.uncertain ? ' · Unconfirmed' : ''
    }</small>
    </span>`
    card.onclick = () => visit(game)
    grid.append(card)
  }
  function update() {
    let count = 0
    games.forEach((game, i) => {
      const found = (filter === 'all' || filter === game.system) && matches(game, search.value)
      grid.children[i].hidden = !found
      if (found) count++
    })
    for (const button of filters) button.setAttribute('aria-pressed', button.dataset.system === filter)
    result.textContent = count === 1 ? '1 title' : count + ' titles'
    empty.hidden = !!count
    grid.scrollTop = 0
  }
  for (const button of filters)
    button.onclick = () => {
      filter = button.dataset.system
      update()
    }
  search.oninput = update
  search.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) grid.querySelector('button:not([hidden])')?.click()
  }
  update()
}
