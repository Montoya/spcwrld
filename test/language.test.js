import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {languages,chooseLanguage,translator} from '../src/language.js'
import {evidenceFor} from '../src/evidence.js'
import {releaseFor} from '../src/releases.js'
import {showingFor} from '../src/showings.js'
import {stationNote} from '../src/station.js'
import {films,slides} from '../src/archive.js'
import {loadFloor} from '../scripts/floor-model.mjs'

test('language preferences respect order, script, region and manual selection',()=>{
  assert.equal(chooseLanguage(['en-CA','ja']),'en')
  assert.equal(chooseLanguage(['invalid_tag','fi','fr-CA']),'fr')
  assert.equal(chooseLanguage(['ja-JP'],'en'),'en')
  assert.equal(chooseLanguage(['pt-PT'],'bogus'),'pt-BR')
  assert.equal(chooseLanguage(['zh-HK']),'zh-Hant')
  assert.equal(chooseLanguage(['zh-Hans-TW']),'zh-Hans')
  assert.equal(chooseLanguage(['zh-TW']),'zh-Hant')
  assert.equal(chooseLanguage(['zh']),'zh-Hans')
  assert.equal(chooseLanguage(['fi']),'en')
})

test('every language covers the welcome, releases, floor notes and archive',()=>{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
  const intro=main.split('function welcome(){')[1].match(/<p>(.*?)<\/p>/)[1]
  const required=new Set([intro,"Let's-a go!",'Start','Floor map','Language','Game index','Sources and further reading'])
  const subjects=loadFloor().targets.map(target=>target.info).concat([{key:'hall'},{key:'catalogue'}])
  for(const subject of subjects){
    required.add(stationNote(subject))
    required.add(releaseFor(subject)?.note)
    required.add(showingFor(subject)?.note)
    for(const item of evidenceFor(subject)){
      required.add(item.caption)
      required.add(item.redrawNote)
    }
  }
  for(const film of films)required.add(film.desc)
  for(const [,heading,body] of slides){required.add(heading);required.add(body)}
  let baseline
  for(const language of Object.keys(languages).filter(code=>code!=='en')){
    const messages=JSON.parse(readFileSync(new URL('../src/locales/'+language+'.json',import.meta.url)))
    const keys=Object.keys(messages).sort()
    baseline??=keys
    assert.deepEqual(keys,baseline,language)
    for(const key of required)if(key)assert.ok(messages[key.trim().replace(/\s+/g,' ')],language+': '+key)
    for(const [key,text] of Object.entries(messages)){
      assert.ok(text.trim()&&!/<unk>|▁|\bX10\d\b/.test(text),language+': '+key)
    }
    const t=translator(language,messages)
    assert.notEqual(t(intro),intro)
    assert.equal(t(' Start '),' '+messages.Start+' ')
    assert.equal(t('Booth 03  /  Tomy'),messages.Booth+' 03 / Tomy')
    assert.equal(t('Release history ↗'),messages['Release history']+' ↗')
    assert.ok(t('The CRT plays 2:10–2:29 from this recording.').startsWith('2:10–2:29 · '))
    assert.equal(t('Unlisted text'),'Unlisted text')
  }
})
