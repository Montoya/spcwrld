import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {languages,chooseLanguage,direction,translator} from '../src/language.js'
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
  assert.equal(chooseLanguage(['he-IL']),'he')
  assert.equal(chooseLanguage(['ar-EG']),'ar')
  assert.equal(chooseLanguage(['hi-IN']),'hi')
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
    const t=translator(language,messages)
    for(const [key,text] of Object.entries(messages)){
      const context=language+': '+key
      assert.ok(text.trim()&&!/<unk>|▁|\bX10\d\b/.test(text),context)
      assert.equal(t(key),text,context)
      for(const term of key.match(/\b(?:19|20)\d{2}\b|64DD|Jolting Pack/g)??[]){
        assert.ok(text.includes(term),context+' — '+term)
      }
      const timedText=text.replace(/(\d+)[分분]\s*(\d{1,2})[秒초]/g,(_,m,s)=>m+':'+s.padStart(2,'0'))
      for(const offset of key.match(/\b\d+:\d\d\b/g)??[]){
        assert.ok(timedText.includes(offset),context+' — '+offset)
      }
    }
    assert.notEqual(t(intro),intro)
    assert.equal(t(' Start '),' '+messages.Start+' ')
    assert.equal(t('Booth 03  /  Tomy'),messages.Booth+' 03 / Tomy')
    assert.equal(t('Release history ↗'),messages['Release history']+' ↗')
    assert.ok(t('▶  Play clip · 10.3 s').startsWith('▶ '+messages['Play clip']+' · '))
    if(direction(language)==='rtl'){
      assert.ok(t('64 Mario Stadium · 28 November 1996').includes('\u206664 Mario Stadium\u2069'))
      assert.equal(t('64 Mario Stadium · Japan'),'\u206664 Mario Stadium\u2069 · '+messages.Japan)
    }
    const range=direction(language)==='rtl'?'\u20662:10–2:29\u2069':'2:10–2:29'
    assert.ok(t('The CRT plays 2:10–2:29 from this recording.').startsWith(range+' · '))
    assert.equal(t('Unlisted text'),'Unlisted text')
  }
})
