const { chromium } = require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {
 for(const width of [320,360,412]){
 const page=await browser.newPage({viewport:{width,height:740},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>{errors.push('Unexpected native dialog: '+d.message());d.dismiss()});
 const url=pathToFileURL(path.resolve('app/src/main/assets/index.html')).href;
 await page.goto(url);await page.locator('.quick-hero').waitFor();
 const click=async(action,value)=>{const loc=page.locator('button[data-action="'+action+'"]'+(value===undefined?'':'[data-value="'+value+'"]'));await loc.first().click()};
 const geometry=async(label)=>{const m=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,brand:getComputedStyle(document.querySelector('.brand strong')).color,footer:document.querySelector('.game-actions')?.getBoundingClientRect().bottom}));assert.ok(m.doc<=m.width+1,label+' overflows: '+JSON.stringify(m));assert.equal(m.brand,'rgb(24, 43, 36)');if(m.footer!==undefined)assert.ok(m.footer<=741,label+' footer outside viewport');};
 await geometry('home');await page.screenshot({path:'ui-screenshots/home-'+width+'.png'});
 for(const g of ['varc','lr','rc','abstract']){await page.locator('nav [data-value="'+g+'"]').click();await geometry(g+' menu');await click(g==='rc'?'quick-rc':'quick-section');await geometry(g+' game');const first=page.locator('[data-action="answer"]').first();if(await first.count())await first.click();else await click('skip');await geometry(g+' feedback');await click('submit');await page.locator('.modal-card').waitFor();await geometry(g+' modal');await click('modal-cancel');await click('submit');await click('modal-ok');await geometry(g+' result');await page.locator('.result-card > summary').first().click();await geometry(g+' expanded solution');if(g==='abstract'){assert.equal(await page.locator('.result-card[open] .answer-figure').count(),2);await page.screenshot({path:'ui-screenshots/abstract-review-'+width+'.png'});}await click('finish');}
 await page.goto(pathToFileURL(path.resolve('app/src/main/assets/air/index.html')).href)
 await page.locator('.airhead').waitFor()
 const checkAir=async label=>{
  const docWidth=await page.evaluate(()=>document.documentElement.scrollWidth)
  assert.ok(docWidth<=width+1,label+' overflows '+width+'px viewport by '+(docWidth-width)+'px')
 }
 await checkAir('AIR 1 home')
 await page.screenshot({path:'ui-screenshots/air-'+width+'.png'})
 const airClick=k=>page.locator('[data-do="'+k+'"]').first().click()
 await airClick('root:open');await checkAir('Root Quest')
 await page.screenshot({path:'ui-screenshots/roots-'+width+'.png'})
 await airClick('root:library');await checkAir('Root library')
 await page.locator('#rq-search').fill('anachronism')
 await airClick('root:card/2');await airClick('root:flip');await checkAir('Root card')
 await airClick('root:back');await airClick('root:back')
 await airClick('root:start/cet');await checkAir('CET words')
 await airClick('root:hint');await airClick('root:pick/0');await checkAir('Root feedback')
 await page.screenshot({path:'ui-screenshots/roots-feedback-'+width+'.png'})
 await airClick('root:next');await airClick('root:back');await airClick('root:back')
 await airClick('learn:open')
 await checkAir('Learn home')
 await page.screenshot({path:'ui-screenshots/learn-'+width+'.png'})
 await airClick('learn:start/frac');await checkAir('Fractions')
 await airClick('learn:guided');await airClick('learn:pick/1');await airClick('learn:solo')
 await airClick('learn:pick/3');await checkAir('Recall feedback')
 await airClick('learn:home')
 await airClick('learn:group/Abstract')
 await airClick('learn:start/turn')
 await airClick('learn:solo')
 await checkAir('Rotation recall')
 await page.screenshot({path:'ui-screenshots/rotation-'+width+'.png'})
 await airClick('learn:home');await airClick('learn:exit')
 for(const item of ['Reports','Papers','Sync','Mocks']){
  await airClick('airTab:'+item);await checkAir('AIR 1 '+item)
 }
 await airClick('mock:0')
 await page.getByRole('button',{name:'Start now'}).click()
 await page.locator('#examTime').waitFor()
 await checkAir('AIR 1 mock')
 await airClick('select:1')
 await airClick('flag')
 await page.reload()
 await page.locator('[data-do="select:1"][aria-pressed="true"]').waitFor()
 await page.screenshot({path:'ui-screenshots/mock-'+width+'.png'})
 await airClick('palette');await checkAir('AIR 1 questions')
 assert.deepEqual(errors,[]);await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
