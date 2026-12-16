import { t } from './localize.js'
import { pathFor } from './displays.js'
import { matches, systems } from './lineup.js'
import { formatGroups } from './showings.js'
import { gallery } from './gallery.js'

// The directory lives in the map dialog, keeping the first-person view clear.
export function gameIndex(container, games, visit) {
  const labels = { all: 'All', ...systems }
  container.innerHTML = `
  <p class="note">Choose a title to visit its display. Labels describe what visitors could try in 1996. The virtual screens show recordings and stills.</p>
  <div class="catalogue-controls">
    <div class="catalogue-search">
      <input type="search" aria-label="Find a game or publisher" placeholder="Game or publisher" autocomplete="off" enterkeyhint="search">
      <select aria-label="Exhibit format in 1996">
        <option value="all">All formats</option>
        ${Object.entries(formatGroups).map(([id,label]) => `<option value="${id}">${label}</option>`).join('')}
      </select>
    </div>
    <div class="filters" role="group" aria-label="Filter by system">
      ${Object.entries(labels)
        .map(
          ([id, name]) =>
            `<button data-system="${id}" aria-pressed="${
              id === 'all'
            }" aria-label="${name}"><b>${name}</b><i aria-hidden="true">${
              { all: 'All', n64: 'N64', sfc: 'SFC', gb: 'GB' }[id]
            }</i> <span></span></button>`
        )
        .join('')}
    </div>
  </div>
  <div class="catalogue-results"><span role="status"></span>
    <button type="button" data-guidebook aria-haspopup="dialog">View 1996 catalogue</button>
  </div>
  <div class="catalogue-grid"></div>
  <p class="note" data-no-results hidden>Try another title or clear the format and system filters.</p>`
  gallery(container.querySelector('[data-guidebook]'), { key: 'catalogue' })
  const search = container.querySelector('input')
  const format = container.querySelector('select')
  const result = container.querySelector('[role=status]')
  const empty = container.querySelector('[data-no-results]')
  const grid = container.querySelector('.catalogue-grid')
  const filters = container.querySelectorAll('[data-system]')
  let filter = 'all'
  for (const game of games) {
    const card = document.createElement('button')
    card.dataset.game = game.slug
    card.dataset.kind = game.showing.group
    card.innerHTML = `<img alt="" loading="lazy" decoding="async" width="68" height="51" src="${pathFor(game.still)}">
    <span><b>${game.name}</b><span class="where">${game.location}</span>
      <small>${systems[game.system]} · <span>${game.showing.label}</span></small>
    </span>`
    card.onclick = () => visit(game)
    grid.append(card)
  }
  function update() {
    const counts = {all: 0, n64: 0, sfc: 0, gb: 0}
    games.forEach((game, i) => {
      const match = (format.value === 'all' || format.value === game.showing.group) &&
        matches(game, search.value, [t(game.name), t(game.location), t(game.showing.label)])
      if (match) {
        counts[game.system]++
        counts.all++
      }
      grid.children[i].hidden = !match || (filter !== 'all' && filter !== game.system)
    })
    const count = counts[filter]
    for (const button of filters) {
      const system = button.dataset.system
      button.setAttribute('aria-pressed', system === filter)
      button.querySelector('span').textContent = counts[system]
    }
    result.textContent = count === 1 ? '1 title' : count + ' titles'
    empty.hidden = !!count
    grid.scrollTop = 0
  }
  for (const button of filters)
    button.onclick = () => {
      filter = button.dataset.system
      update()
    }
  format.onchange = update
  search.oninput = update
  update()
  search.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) grid.querySelector('button:not([hidden])')?.click()
  }
  update()
}
