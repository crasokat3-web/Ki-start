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
  for(const name of ['index','plattform','login','lernpfad','wissenstests','abschlussprojekt','spielwiese','registrieren']){
   await page.goto(base+name+'.html');
   assert.equal(await page.locator('body.main-map').count(),1);
   assert.equal(await page.locator('#earth-stage').count(),0);
   await page.locator('.language-switch a[lang="en"]').click();
   assert.equal(await page.locator('html').getAttribute('lang'),'en');
   assert.equal(await page.locator('.language-switch a[aria-current="page"]').innerText(),'EN');
   assert((await page.locator('.language-note').innerText()).includes('currently in German'));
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
  assert.equal(await area.locator('[data-result] a[lang="de"]').count(),3);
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
