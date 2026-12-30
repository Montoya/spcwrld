import {translateSigns} from './art.js'
import {languages, chooseLanguage, direction, translator} from './language.js'

const bundles = import.meta.glob('./locales/*.json', {import:'default'})
let exhibitionBundles = {}
const storageKey = 'spaceworld.language'
let preference = ''
try { preference = localStorage.getItem(storageKey) || '' } catch { /* Private storage disabled */ }
let translate = text => text
let revision = 0
export const t = text => translate(text)

// Translations are plain text. Keep the original per node so switching
// languages never reparses HTML or replaces controls, media or listeners.
const originals = new WeakMap()
const attributes = ['title','aria-label','alt','placeholder','data-movie']
function render(node, key, value) {
  if (!value) return
  let fields = originals.get(node)
  if (!fields) originals.set(node, fields = {})
  const previous = fields[key]
  const source = previous?.output === value ? previous.source : value
  const output = translate(source)
  fields[key] = {source,output}
  if (value === output) return
  if (key === 'text') node.data = output
  else node.setAttribute(key,output)
}
function localize(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.data.trim()) render(node,'text',node.data)
    return
  }
  if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script,style,noscript,kbd,[translate=no]')) return
  for (const name of attributes) if (node.hasAttribute(name)) render(node,name,node.getAttribute(name))
  for (const child of node.childNodes) localize(child)
}

async function apply() {
  const request = ++revision
  let locale = chooseLanguage(navigator.languages || [navigator.language], preference)
  let messages = {}
  if (locale !== 'en') {
    try {
      const path = './locales/'+locale+'.json'
      const [base, extra] = await Promise.all([bundles[path](), exhibitionBundles[path]?.()])
      messages = extra ? {...base, ...extra} : base
    }
    catch (error) { console.warn('Unable to load language file',error); locale = 'en' }
  }
  if (request !== revision) return
  translate = translator(locale,messages)
  document.documentElement.lang = locale
  document.documentElement.dir = direction(locale)
  translateSigns(locale,translate)
  localize(document.body)
}

export async function initLanguage(additions = {}) {
  exhibitionBundles = additions
  await apply()
  // The gallery, projection, HUD and dialogs update independently.
  new MutationObserver(records => {
    for (const {type,target,attributeName,addedNodes} of records) {
      if (type === 'attributes') render(target,attributeName,target.getAttribute(attributeName))
      else if (type === 'characterData') localize(target)
      else for (const child of addedNodes) localize(child)
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:attributes})
  window.addEventListener('languagechange',()=>{ if (!preference) apply() })
}

export function languagePicker() {
  const label = document.createElement('label')
  label.className = 'language-picker'
  label.innerHTML = '<span aria-hidden="true">🌐</span><select aria-label="Language"></select>'
  const select = label.querySelector('select')
  select.add(new Option('Automatic',''))
  for (const [code,name] of Object.entries(languages)) {
    const option = new Option(name,code)
    option.lang = code
    option.dir = direction(code)
    option.translate = false
    select.add(option)
  }
  select.value = Object.hasOwn(languages,preference) ? preference : ''
  select.onchange = async () => {
    preference = select.value
    try { localStorage.setItem(storageKey,preference) } catch { /* Use this selection for the tab */ }
    await apply()
  }
  return label
}
