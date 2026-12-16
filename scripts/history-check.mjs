// Navigate through public links and use the same prompt as a visitor.
// SETA’s two golf stops must agree even though the next cabinet is a racer.
import assert from 'node:assert/strict'
import {loadFloor} from './floor-model.mjs'
import {lineup} from '../src/lineup.js'
import {showings} from '../src/showings.js'
import {releases} from '../src/releases.js'

export async function historyCheck(browser,base) {
 const games=lineup(loadFloor())
 const sample=['st-andrews','kirbys-air-ride','rev-limit','pachio-kun-game-gallery','midori-no-makibao','detective-conan','mother-3','zelda-64','trouble-makers','goemon-5','super-bomberman-5','soccer-64','mission-impossible','fune-taro','tetris-plus','nintama-rantaro-3','shining-scorpion','snoopy-no-hajimete-no-otsukai','hexen','multi-racing-championship','blade-barrel','dual-heroes','turok','mahjong-master','mahjong-64']
 for(const mobile of [false,true]){
  const viewport=mobile?{width:390,height:844}:{width:1280,height:760}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.setDefaultTimeout(13000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.route('https://**/*',r=>r.abort())
  await page.goto(new URL('#entrance',base).href)
  await page.locator('#load').waitFor({state:'hidden'})
  const press=s=>page.locator(s)[mobile?'tap':'click']()
  const check=async (hash,name)=>{
   await page.evaluate(h=>{location.hash=h},hash)
   await page.waitForFunction(label=>document.querySelector('#action span')?.textContent===label,name)
   if(mobile)await press('#action')
   else await page.keyboard.press('e')
   await page.locator('#dialog.exhibit').waitFor()
   assert.equal(await page.locator('#dialog h2').innerText(),name,hash)
   assert.equal(await page.locator('.release-meta a').getAttribute('href'),releases[name].source)
   const kind=page.locator('#dialog .showing')
   assert.equal(await kind.getAttribute('data-kind'),showings[name].group,name)
   assert.equal(await kind.locator('summary b').innerText(),showings[name].label,name)
   const body=await page.locator('#dialog').textContent()
   assert.ok(body.includes(releases[name].note),name)
   assert.ok(await page.locator('#dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1),hash+' overflow')
   if(name==='St Andrews'){
    assert.match(body,/Eikō no Saint Andrews/)
    assert.doesNotMatch(body,/Rev Limit|time trial|racing|prototype recording/i)
    assert.equal(await page.locator('#recording').count(),0)
    if(hash==='seta-golf')assert.match(body,/Booth 01/)
   }
   if(hash==='rev-limit')assert.match(await page.locator('#recording').innerText(),/SETA/)
   const photo=page.locator('#dialog .original img')
   await photo.evaluate(el=>el.decode())
   if(!hash.includes('/')||sample.includes(hash.slice(5)))
    await page.screenshot({path:'/tmp/sw-history-'+hash.replace('game/','')+'-'+viewport.width+'.jpg',quality:94})
   if(name==='Zelda 64'){
    assert.match(await page.locator('#dialog .intro').innerText(),/Triforce.*never appeared/)
    assert.match(body,/C buttons/)
   }
   if(['seta-golf','game/zelda-64','game/hexen','game/multi-racing-championship','game/dual-heroes','game/blade-barrel'].includes(hash)){
    await press('#dialog .showing summary')
    assert.ok(await kind.locator('p').isVisible())
    await page.screenshot({path:'/tmp/sw-evidence-'+hash.replace('game/','')+'-'+viewport.width+'.jpg',quality:94})
    const id=await kind.locator('[data-proof]').first().getAttribute('data-proof')
    await press('#dialog .showing [data-proof]:first-of-type')
    const proof=page.locator('#viewer .original img')
    await proof.evaluate(el=>el.decode())
    assert.ok((await proof.getAttribute('src')).endsWith('/'+id+'.jpg'))
    await press('#viewer [data-dismiss]')
    await press('#dialog .showing summary')
    // Restore the default gallery item before testing the movie.
    await press('#dialog .close')
    await page.locator('#dialog').waitFor({state:'hidden'})
    if(mobile)await press('#action')
    else await page.keyboard.press('e')
   }
   const film=({'game/nintama-rantaro-3':'nintama','game/tetris-plus':'tetris','game/shining-scorpion':'scorpion','game/snoopy-no-hajimete-no-otsukai':'snoopy','game/zelda-64':'zelda','seta-golf':'golf','game/kirbys-air-ride':'kirby','game/pachio-kun-game-gallery':'pachio','game/midori-no-makibao':'makibao'})[hash]
   if(film){
    await press('#dialog .original')
    await page.waitForFunction(key=>{
     const v=document.querySelector('#viewer video')
     return v?.currentSrc.endsWith('/'+key+'.mp4')&&v.currentTime>.05
    },film)
    await press('#viewer [data-dismiss]')
   }
   await press('#dialog .close')
  }
  await check('seta-golf','St Andrews')
  await check('rev-limit','Rev Limit')
  const group=games.filter(g=>process.argv.includes('--all')||sample.includes(g.slug))
  for(const game of group)await check('game/'+game.slug,game.name)
  assert.deepEqual(errors,[])
  console.log(viewport.width+'px',group.length+' release cards, both SETA links, direct source viewer and nine local videos OK')
  await page.close()
 }
}
