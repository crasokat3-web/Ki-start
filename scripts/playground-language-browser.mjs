import {chromium} from 'playwright';
import {expect} from 'playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('.');
const server=createServer(async(req,res)=>{try{
 const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+sep))throw Error();
 const bytes=await readFile(path);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.ttf':'font/ttf','.webp':'image/webp'})[extname(path)]||'application/octet-stream');res.end(bytes);
}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 for(const width of [320,768,1280]){
  const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage();const errors=[];const transfers=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',req=>{if(req.method()==='POST')transfers.push(req.url());});
  await page.goto(base+'spielwiese-en.html');
  assert.equal(await page.locator('#suggestion-template option').count(),80);
  assert.equal(await page.locator('#suggestion-category option').count(),11);
  await expect(page.locator('#ai-status')).toContainText('Live AI is not enabled');assert(await page.locator('#ask-ai').isDisabled());
  await page.locator('#check-prompt').click();await expect(page.locator('#practice-feedback')).toContainText('Enter a prompt first');
  for(const category of await page.locator('#suggestion-category option').evaluateAll(options=>options.slice(1).map(x=>x.value))){
   await page.locator('#suggestion-category').selectOption(category);assert.equal(await page.locator('#suggestion-template option').count(),8);
  }
  await page.locator('#suggestion-category').selectOption('');
  await page.locator('#suggestion-template').selectOption('vorlage-007');await page.locator('#use-suggestion').click();
  assert((await page.locator('#practice-input').inputValue()).includes('Write a cancellation'));
  await page.locator('#check-prompt').click();await expect(page.locator('#practice-feedback')).toContainText('Fill in these placeholders');
  await page.locator('#practice-input').fill('Write an email');await page.locator('#check-prompt').click();
  await expect(page.locator('#practice-feedback')).toContainText('Detected focus: Message');
  await page.locator('#practice-feedback button').click();assert((await page.locator('#practice-input').inputValue()).includes('Context and audience'));
  await page.locator('#compare-results').click();await expect(page.locator('#comparison-status')).toContainText('Fill in both versions');
  await page.locator('#comparison-first').fill('Hi Ben');await page.locator('#comparison-second').fill('Hi Ben on Saturday');
  await page.locator('#compare-results').click();await expect(page.locator('#comparison-status')).toContainText('2 words more');
  await page.locator('#comparison-second').fill(' Hi Ben ');await page.locator('#comparison-reason').fill('Both say the same.');
  await page.locator('#compare-results').click();await expect(page.locator('#comparison-status')).toContainText('identical');
  await page.locator('#clear-prompt').click();assert.equal(await page.locator('#comparison-first').inputValue(),'');assert.equal(await page.locator('#practice-input').inputValue(),'');
  await page.goto(base+'spielwiese-en.html?lektion=einstieg-5&private=do-not-transfer');
  await expect(page.locator('#practice-input')).toHaveValue(/city park entrance/);
  assert.equal(await page.locator('#exercise-checklist input').count(),3);assert.equal(await page.locator('#exercise-source').getAttribute('lang'),'en');
  for(const check of await page.locator('#exercise-checklist input').all())await check.check();
  await expect(page.locator('#exercise-review-status')).toContainText('All criteria self-checked');
  await page.locator('#practice-input').fill('Write a new invitation');assert.equal(await page.locator('#exercise-checklist input:checked').count(),0);
  await page.locator('.language-switch a[lang="de"]').click();
  assert(new URL(page.url()).search==='?lektion=einstieg-5');assert((await page.locator('#practice-input').inputValue()).includes('Stadtparks'));
  await page.locator('.language-switch a[lang="en"]').click();assert((await page.locator('#practice-input').inputValue()).includes('city park entrance'));
  await page.locator('#practice-input').fill('Private draft must disappear');await page.reload();assert(!(await page.locator('#practice-input').inputValue()).includes('Private draft'));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+width);
  assert.equal(transfers.length,0);assert.deepEqual(errors,[]);await context.close();
 }
 const context=await browser.newContext(),page=await context.newPage();
 // Every translated exercise loads; translated chapter sources stay English.
 const data=JSON.parse(await readFile('assets/playground-content.en.json','utf8'));
 for(const [id,lesson] of Object.entries(data.lessons)){
  await page.goto(base+'spielwiese-en.html?lektion='+id);await expect(page.locator('#exercise-review-name')).toHaveText(lesson.title);
  await expect(page.locator('#practice-input')).toHaveValue(lesson.prompt);await expect(page.locator('#exercise-checklist')).toContainText(lesson.criterion);
  const translated=id.startsWith('einstieg-');
  assert.equal(await page.locator('#exercise-source').getAttribute('lang'),translated?'en':'de');
  await page.locator('#exercise-source').click();
  assert.equal(await page.locator('html').getAttribute('lang'),translated?'en':'de');
  assert(await page.locator(new URL(page.url()).hash).evaluate(node=>node.open));
 }
 for(const query of ['vorlage=unknown','lektion=__proto__','projekt=unknown']){
  await page.goto(base+'spielwiese-en.html?'+query);await expect(page.locator('#practice-feedback')).toContainText('not found');
 }
 await page.goto(base+'abschlussprojekt-en.html');await page.locator('a[href="spielwiese-en.html?projekt=vereins-infotag"]').click();
 await expect(page.locator('#practice-input')).toHaveValue(/Respond in English/);await expect(page.locator('#practice-feedback')).toContainText('Final project loaded');
 // Fake server replies only: exercise translated consent, success and error paths.
 await page.route('**/assets/ai-config.js',route=>route.fulfill({contentType:'text/javascript',body:'window.KI_START_AI={endpoint:"https://ai.example.test/answer"};'}));
 let status=200;let body={answer:'Fictional test answer.'};let sent=0;
 await page.route('https://ai.example.test/**',async route=>{
  if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'}});
  if(route.request().method()==='POST')sent++;
  await route.fulfill({status,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'},contentType:'application/json',body:JSON.stringify(body)});
 });
 await page.goto(base+'spielwiese-en.html');await page.locator('#ask-ai').click();await expect(page.locator('#ai-status')).toContainText('Enter your prompt first');
 await page.locator('#practice-input').fill('Write a fictional invitation.');await page.locator('#ask-ai').click();await expect(page.locator('#ai-status')).toContainText('Confirm the data-transfer notice');assert.equal(sent,0);
 await page.locator('#ai-transfer').check();await page.locator('#ask-ai').click();await expect(page.locator('#ai-status')).toContainText('AI response received');await expect(page.locator('#ai-answer')).toHaveText('Fictional test answer.');
 for(const [code,message] of [[400,'invalid'],[403,'not yet authorised'],[413,'too long'],[429,'request limit'],[503,'not available']]){
  status=code;body={};await page.locator('#ask-ai').click();await expect(page.locator('#ai-status')).toContainText(message);
 }
 await context.close();console.log('Passed: English playground templates, categories, local checks, revisions, comparison, self-check resets, 25 exercise transfers, language retention, no local data transfer and mocked AI messages at 320/768/1280px.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
