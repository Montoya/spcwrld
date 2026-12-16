// Keep stable English identifiers for links, game data and scene logic.
export const languages = {
  en: 'English', ja: '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文',
  es: 'Español', 'pt-BR': 'Português (Brasil)', fr: 'Français', de: 'Deutsch',
  it: 'Italiano', ru: 'Русский', ko: '한국어', pl: 'Polski', tr: 'Türkçe',
  th: 'ไทย', uk: 'Українська', he: 'עברית', ar: 'العربية', hi: 'हिन्दी',
}

export const direction = locale => ['he','ar'].includes(locale) ? 'rtl' : 'ltr'

export function chooseLanguage(preferences, override) {
  if (Object.hasOwn(languages, override)) return override
  for (const tag of preferences) {
    try {
      const locale = new Intl.Locale(tag)
      if (locale.language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-Hant' : 'zh-Hans'
      if (locale.language === 'pt') return 'pt-BR'
      if (Object.hasOwn(languages, locale.language)) return locale.language
    } catch { /* Ignore invalid preference tags. */ }
  }
  return 'en'
}

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export function translator(locale, messages) {
  if (locale === 'en') return text => text
  const lookup = key => Object.hasOwn(messages, key) ? messages[key] : key
  const dates = new Map()
  const seconds = new Intl.NumberFormat(locale, {style:'unit',unit:'second',unitDisplay:'short'})
  const rtl = direction(locale) === 'rtl'
  // Keep recording ranges and titles beginning with numbers in reading order.
  const leftToRight = value => rtl ? '\u2066'+value+'\u2069' : value
  function translate(key) {
    // A complete caption can contain a timestamp followed by more prose.
    if (Object.hasOwn(messages,key)) return messages[key]
    // Keep exact recording offsets and counts out of translated prose.
    const clip = key.match(/^(This|The) CRT plays ([0-9:., –]+) from /)
    if (clip) {
      const note = clip[1] === 'This'
        ? 'This CRT plays an excerpt from the 28 November broadcast with its original TV audio. The voices belong to the program. The theater shows the full episode.'
        : key.includes('original narration')
          ? 'The CRT plays this excerpt with the original narration. The exact game build shown here in 1996 is unverified.'
          : 'The CRT plays this excerpt from the recording. The exact game build shown here in 1996 is unverified.'
      return leftToRight(clip[2]) + ' · ' + lookup(note)
    }
    if (/^\d+ printed frames$/.test(key)) return lookup('Printed frames') + ' · ' + key.split(' ')[0]
    const timed = key.match(/^(.+) · (\d+:.*)$/)
    if (timed) return translate(timed[1]) + ' · ' + leftToRight(timed[2])
    if (key.endsWith(' ↗')) return translate(key.slice(0,-2)) + ' ↗'
    if (key === '← Floor map') return (rtl ? '→ ' : '← ') + lookup('Floor map')
    if (/^Games · \d+ →$/.test(key)) return key.replace('Games',lookup('Games')).replace('→',rtl?'←':'→')
    if (/^\d+ titles?$/.test(key)) return lookup('Titles') + ' · ' + key.split(' ')[0]
    if (/^Booth \d+/.test(key)) return key.replace('Booth',lookup('Booth'))
    if (/^Row [A-E] \/ /.test(key)) return lookup('Row') + key.slice(3,8) + translate(key.slice(8))
    if (/^Watch from row [A-E]$/.test(key)) return lookup('Watch from row') + ' ' + key.at(-1)
    const duration = key.match(/^▶ Play clip · (\d+(?:\.\d+)?) s$/)
    if (duration) return '▶ ' + lookup('Play clip') + ' · ' + seconds.format(Number(duration[1]))
    if (key.startsWith('▶ ')) return '▶ ' + translate(key.slice(2))
    if (key.startsWith('Play ')) return lookup('Play') + ' · ' + translate(key.slice(5))
    for (const prefix of ['Archival frame of','Reconstructed sign based on','Period screenshot']) {
      if (key.startsWith(prefix+' ')) return lookup(prefix) + ' · ' + key.slice(prefix.length+1).replace(' of ',' / ')
    }
    const date = key.match(/^(?:(\d{1,2}) )?([A-Z][a-z]{2}) (\d{4})$/)
    if (date && months.includes(date[2])) {
      if (!dates.has(key)) dates.set(key, new Intl.DateTimeFormat(locale, {
        calendar:'gregory', year:'numeric', month:'short', day:date[1]?'numeric':undefined,
      }).format(new Date(+date[3],months.indexOf(date[2]),Number(date[1]||1))))
      return dates.get(key)
    }
    if (/^(scan|p\.|pp\.|pull-out p\.|Archived) \d/.test(key) && !key.includes(' · ')) {
      return key.replace(/^(scan|p\.|pp\.|pull-out p\.|Archived)/, word =>
        lookup(word === 'scan' ? 'Scan' : word === 'Archived' ? word : word.startsWith('pull') ? 'Pull-out' : 'Page'))
    }
    if (key.includes(' · ')) return key.split(' · ').map(translate).join(' · ')
    return /^\d+ \p{Script=Latin}/u.test(key) ? leftToRight(key) : key
  }
  return text => text.replace(/\S[\s\S]*\S|\S/, value => translate(value.replace(/\s+/g,' ')))
}
