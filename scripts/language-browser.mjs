import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';
await import('./playground-language-browser.mjs');
const root=resolve('.');
const server=createServer(async(req,res)=>{try{
 const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!path.startsWith(root+sep))throw Error('invalid path');
 const data=await readFile(path);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf','.jpg':'image/jpeg'})[extname(path)]||'application/octet-stream');res.end(data);
}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const width of [320,768,1280]){
  const context=await browser.newContext({viewport:{width,height:900},javaScriptEnabled:false});
  const page=await context.newPage();
  for(const name of ['index','plattform','login','lernpfad','wissenstests','abschlussprojekt','spielwiese','registrieren','uebungen','einstieg','ki-grundlagen','ki-tools','ki-alltag','ki-chancen']){
   await page.goto(base+name+'.html');
   assert.equal(await page.locator('body.main-map').count(),1);
   assert.equal(await page.locator('#earth-stage').count(),0);
   await page.locator('.language-switch a[lang="en"]').click();
   assert.equal(await page.locator('html').getAttribute('lang'),'en');
   assert.equal(await page.locator('.language-switch a[aria-current="page"]').innerText(),'EN');
   assert((await page.locator('.language-note').innerText()).includes('currently in German'));
   if(['einstieg','ki-grundlagen','ki-tools','ki-alltag','ki-chancen'].includes(name)){
    assert.equal(await page.locator('.course-lesson').count(),6);
    assert.equal(await page.locator('.course-solution').count(),5);
    await page.locator('details').evaluateAll(nodes=>nodes.forEach(node=>{node.open=true;}));
    assert((await page.locator('.course-illustration img').getAttribute('alt')).length>30);
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow at '+width);
   await page.locator('.language-switch a[lang="de"]').click();
   assert.equal(await page.locator('html').getAttribute('lang'),'de');
  }
  await page.goto(base+'index-en.html');
  await page.locator('a[href="login-en.html"]').first().click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert((await page.locator('h1').innerText()).includes('Welcome'));
  await page.locator('a[href="plattform-en.html"]').first().click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  await context.close();
 }
 const exerciseContext=await browser.newContext();
 const exercise=await exerciseContext.newPage();
 for(const suffix of ['', '-en']){
  const english=suffix==='-en';
  await exercise.goto(base+'uebungen'+suffix+'.html');
  const form=exercise.locator('#quiz-form'), result=exercise.locator('#quiz-result');
  await form.evaluate(f=>f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
  assert((await result.innerText()).includes(english?'all three questions':'alle drei Fragen'));
  for(const [name,value] of [['q1','b'],['q2','a'],['q3','b']])await form.locator(`[name="${name}"][value="${value}"]`).check();
  await form.locator('[type="submit"]').click();
  assert((await result.innerText()).includes(english?'3 of 3 answers correct':'3 von 3 Antworten richtig'));
  assert((await result.innerText()).includes(english?'Check important facts':'Wichtige Fakten prüfen'));
  await form.locator('[name="q1"][value="a"]').check();
  assert(await result.isHidden(),'An answer change invalidates the score');
  await form.locator('[type="submit"]').click();
  assert((await result.innerText()).includes(english?'2 of 3':'2 von 3'));
  await form.locator('[type="reset"]').click();
  assert(await result.isHidden());
  assert.equal(await form.locator(':checked').count(),0);
 }
 await exercise.goto(base+'plattform-en.html');
 await exercise.locator('a[href="uebungen-en.html"]').first().click();
 assert.equal(await exercise.locator('h1').innerText(),'Exercises');
 assert.equal(await exercise.locator('a[lang="de"][href*="#uebung-"]').count(),0);
 assert.equal(await exercise.locator('a[href*="-en.html#uebung-"]').count(),10);
 await exercise.locator('a[href="spielwiese-en.html?vorlage=vorlage-007"]').click();
 assert.equal(await exercise.locator('#practice-input').inputValue(),await exercise.evaluate(()=>window.KI_START_TEMPLATES.find(t=>t.id==='vorlage-007').prompt));
 assert.equal(await exercise.locator('html').getAttribute('lang'),'en');
 await exerciseContext.close();
 const lessons=await browser.newContext();
 const chapter=await lessons.newPage();
 const errors=[];chapter.on('pageerror',error=>errors.push(error.message));
 await chapter.goto(base+'einstieg-en.html#kapitel-6');
 await chapter.waitForFunction(()=>document.querySelector('#kapitel-6').open);
 await chapter.locator('#kapitel-6 a[href="#uebung-5"]').click();
 await chapter.waitForFunction(()=>document.querySelector('#uebung-5').open);
 await chapter.locator('#uebung-5 .course-solution summary').click();
 assert((await chapter.locator('#uebung-5 .course-solution').innerText()).includes('city park entrance'));
 await chapter.locator('#uebung-5 a[href="spielwiese-en.html?lektion=einstieg-5"]').click();
 assert.equal(await chapter.locator('#exercise-source').getAttribute('lang'),'en');
 await chapter.locator('#exercise-source').click();
 assert(new URL(chapter.url()).pathname.endsWith('einstieg-en.html'));
 await chapter.waitForFunction(()=>document.querySelector('#uebung-5').open);
 await chapter.locator('a[href="wissenstests-en.html#test-einstieg"]').click();
 const introduction=chapter.locator('[data-knowledge-test="einstieg"]');
 for(const [index,value] of [1,0,2].entries())await introduction.locator(`[data-question="${index}"] input[value="${value}"]`).check();
 await introduction.locator('[data-evaluate]').click();
 await introduction.locator('[data-result] a').first().click();
 assert.equal(await chapter.locator('html').getAttribute('lang'),'en');
 await chapter.waitForFunction(()=>document.getElementById(location.hash.slice(1))?.open);
 assert.deepEqual(errors,[]);
 await lessons.close();
 const interactive=await browser.newContext();
 const quiz=await interactive.newPage();
 await quiz.goto(base+'wissenstests-en.html');
 const areas=quiz.locator('[data-knowledge-test]');
 assert.equal(await areas.count(),5);
 for(const area of await areas.all()){
  await area.locator('[data-evaluate]').click();
  assert((await area.locator('[data-result]').innerText()).includes('still unanswered'));
  const fields=await area.locator('[data-question]').all();
  for(const [i,field] of fields.entries())await field.locator('input[value="'+[1,0,2][i]+'"]').check();
  await area.locator('[data-evaluate]').click();
  assert((await area.locator('[data-result]').innerText()).includes('3 of 3 answers correct'));
  assert.equal(await area.locator('[data-result] a[lang="en"]').count(),3);
  for(const [i,field] of fields.entries())await field.locator('input[value="'+[0,1,0][i]+'"]').check();
  assert(await area.locator('[data-result]').isHidden());
  await area.locator('[data-evaluate]').click();
  assert((await area.locator('[data-result]').innerText()).includes('0 of 3 answers correct'));
  await area.locator('[data-reset]').click();
  assert.equal(await area.locator('input:checked').count(),0);
  assert(await area.locator('[data-result]').isHidden());
 }
 await quiz.goto(base+'lernpfad-en.html');
 await quiz.locator('a[href="abschlussprojekt-en.html"]').click();
 assert.equal(await quiz.locator('h1').innerText(),'Your final project');
 await quiz.locator('.language-switch a[lang="de"]').click();
 assert.equal(await quiz.locator('h1').innerText(),'Dein Abschlussprojekt');
 await quiz.goto(base+'index-en.html');
 await quiz.locator('#start a[href="registrieren-en.html"]').click();
 assert.equal(await quiz.locator('h1').innerText(),'Register now.');
 assert.equal(await quiz.locator('fieldset[disabled] input').count(),4);
 assert.equal(await quiz.locator('form[action]').count(),0,'Static preview cannot submit account details');
 await quiz.locator('a[href="login-en.html"]').first().click();
 assert.equal(await quiz.locator('html').getAttribute('lang'),'en');
 assert.equal(await quiz.locator('a[href="registrieren-en.html"]').count(),1);
 await interactive.close();
 console.log('Passed: DE/EN selection, return to German, English overview navigation, no JavaScript and 320/768/1280px layouts.');
} finally {await browser?.close();await new Promise(r=>server.close(r));}
