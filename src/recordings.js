import { sequenceFor } from './paper.js'
import comparisons from './comparisons.json' with { type: 'json' }

// Reference films belong to the visitor's archive. None of these IDs are
// feeds for in-world video textures. SETA's trial and the video aisle share
// the same Rev Limit prototype recording.
export function comparisonsFor({ still, key }) {
  const id = key === 'dd' ? 'dd' : still === 530 ? 529 : sequenceFor(still)[0]
  const films = comparisons[id]
  return films ? [films].flat() : []
}

// Optional hosted programs appear only after the visitor requests a close-up.
// Keep later retail footage separate from the unattended 1996 image sequence.
const retailPrograms = {
  '18-conan': {
    id: 'MnJejJLseoI',
    name: 'Detective Conan · Japanese retail gameplay',
    author: 'JustPlayGames',
  },
}
export function retailFor(still) {
  return retailPrograms[sequenceFor(still)[0]]
}

export function watchURL({ id, start }) {
  return 'https://www.youtube.com/watch?v=' + id + (start ? '&t=' + Math.floor(start) + 's' : '')
}

// Mount only on a visitor's request. Nothing covers the player's controls.
export function youtubePlayer(film, title) {
  const frame = document.createElement('iframe')
  const params = new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0 })
  if (film.start) params.set('start', Math.floor(film.start))
  if (film.end) params.set('end', Math.floor(film.end))
  if (film.captions) {
    params.set('cc_lang_pref', film.captions)
    params.set('cc_load_policy', '1')
  }
  frame.title = title
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen = true
  frame.src = 'https://www.youtube-nocookie.com/embed/' + film.id + '?' + params
  return frame
}
