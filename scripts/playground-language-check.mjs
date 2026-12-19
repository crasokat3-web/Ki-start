import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(p,'utf8');
function data(file,key){const c={window:{},document:{getElementById:()=>null},location:{search:''},URLSearchParams};vm.runInNewContext(read(file),c);return JSON.parse(JSON.stringify(c.window[key]));}
const de=data('assets/templates.js','KI_START_TEMPLATES'), en=data('assets/templates-en.js','KI_START_TEMPLATES');
assert.equal(en.length,80);assert.equal(new Set(en.map(x=>x.category)).size,10);
assert.deepEqual(en.map(x=>x.id),de.map(x=>x.id));
for(const item of en){assert(item.title&&item.prompt.length>100&&item.prompt.length<6000);assert(/\[[^\]]+\]/.test(item.prompt));assert.notEqual(item.prompt,de.find(x=>x.id===item.id).prompt);}
const lessons=data('assets/lesson-prompts.js','KI_START_LESSON_PROMPTS'), english=data('assets/lesson-prompts-en.js','KI_START_LESSON_PROMPTS');
const checks=data('assets/exercise-checks.js','KI_START_EXERCISE_CHECKS'), englishChecks=data('assets/exercise-checks-en.js','KI_START_EXERCISE_CHECKS');
assert.equal(Object.keys(english).length,25);assert.deepEqual(Object.keys(english).sort(),Object.keys(lessons).sort());
for(const id of Object.keys(lessons)){assert(english[id].prompt&&english[id].title&&englishChecks[id].criterion);assert.notEqual(english[id].prompt,lessons[id].prompt);assert.equal(englishChecks[id].source,checks[id].source.replace(/^einstieg\.html/,"einstieg-en.html"));}
for(const lang of ['de','en']){
 const c={window:{},document:{documentElement:{lang}}};vm.createContext(c);
 for(const f of ['playground-i18n.js','playground-analysis.js'])vm.runInContext(read('assets/'+f),c);
 const ui=c.window.KI_START_PLAYGROUND;
 assert.equal(ui.text('Gib zuerst deinen Prompt ein.'),lang==='en'?'Enter your prompt first.':'Gib zuerst deinen Prompt ein.');
 if(lang==='de')continue;
 const cases=[['Write an email to Tom with a subject line, no more than 60 words.','Message'],['Compare products with a budget of 50 euros.','Comparison or offer'],['Explain percentages for a beginner.','Learning and explaining'],['Create Python code for Linux.','Technical task'],['Plan a trip for 3 days.','Planning'],['Summarise the following text: fictional notes.','Text editing'],['Create an image with blue colours.','Image idea'],['Something','General task']];
 for(const [text,category] of cases)assert.equal(ui.analyse(text).category,category);
 const result=ui.analyse('Write a short but detailed email to [recipient].');
 assert(result.hints.some(x=>x.includes('[recipient]')));assert(result.hints.some(x=>x.includes('both a short and a detailed')));
 assert(result.revised.startsWith('Write a short but detailed email'));
 assert(!/Empfänger|Erstelle|Ausgabe|Kontext/.test(result.revised));
}
const html=read('spielwiese-en.html');for(const f of ['templates-en','lesson-prompts-en','exercise-checks-en','playground-i18n','playground-analysis'])assert(html.includes('assets/'+f+'.js'));
assert(read('abschlussprojekt-en.html').includes('spielwiese-en.html?projekt=vereins-infotag'));
for(const file of ['playground-analysis.js','playground-language.js','playground-i18n.js'])assert(!/localStorage|sessionStorage|fetch\(|innerHTML/.test(read('assets/'+file)));
console.log('Passed: 80 translated templates, 10 categories, 25 exercise prompts and criteria, matching IDs and sources, English analysis profiles and bilingual status messages.');
