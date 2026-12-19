
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { posix } from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
const read=p=>readFileSync(p,"utf8");
const catalogueContext={window:{}};vm.runInNewContext(read("assets/templates.js"),catalogueContext);
const templates=catalogueContext.window.KI_START_TEMPLATES;
assert.equal(templates.length,80);assert.equal(new Set(templates.map(t=>t.id)).size,80);
assert.equal(new Set(templates.map(t=>t.category)).size,10);
for(const t of templates){assert(t.title&&t.category&&t.prompt.length>100&&t.prompt.length<6000);assert(/\[[^\]]+\]/.test(t.prompt));}
const pages=readdirSync(".").filter(f=>f.endsWith(".html"));
for(const file of pages){
const html=read(file),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,file+" duplicate ID");
assert(!html.includes("<!DOCTYPE html>\\n"),file+" literal newline");
for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
const link=match[1];if(/^(https?:|mailto:|data:)/.test(link))continue;
const [path,fragment]=link.split("#"),target=posix.normalize(posix.join(posix.dirname(file),path.split("?")[0]||posix.basename(file)));
assert(existsSync(target),file+" broken link "+link);
if(fragment&&target.endsWith(".html"))assert(read(target).includes('id="'+fragment+'"'),file+" broken fragment "+link);
}
}
const app=read("assets/app.js");
new vm.Script(app);new vm.Script(read("assets/ai-client.js"));new vm.Script(read("assets/ai-config.js"));
class Element{
constructor(tag="div"){this.tag=tag;this.children=[];this.listeners={};this._value=undefined;this._text="";this.disabled=false;this.hidden=false;this.attributes={};}
get value(){return this._value??(this.tag==="select"?(this.children[0]?.value??""):"");}
set value(v){this._value=v;}
get textContent(){return this._text;}
set textContent(v){this._text=v;this.children=[];}
append(...items){this.children.push(...items);}
replaceChildren(...items){this.children=items;if(this.tag==="select")this._value=undefined;}
addEventListener(name,fn){this.listeners[name]=fn;}
setAttribute(k,v){this.attributes[k]=v;}
focus(){} scrollIntoView(){}
}
function environment(ids,search="",lang=null){
const nodes={};
for(const id of ids){const node=nodes[id]=new Element(id.includes("category")||id==="suggestion-template"?"select":"div");
if(id.includes("category")){const placeholder=new Element("option");placeholder.value="";node.append(placeholder);}}
const context={window:{KI_START_TEMPLATES:templates},document:{getElementById:id=>nodes[id]??null,createElement:tag=>new Element(tag)},location:{search,href:"https://example.test/spielwiese.html",hash:""},URL,URLSearchParams,navigator:{clipboard:{writeText:async()=>{}}},FormData:class{constructor(form){this.answers=form.answers;}get(key){return this.answers[key];}}};
vm.createContext(context);
if(lang){context.document.documentElement={lang};vm.runInContext(read("assets/playground-i18n.js"),context);}
vm.runInContext(app,context);
return {nodes,context};
}
const library=environment(["prompt-results","prompt-category","prompt-search","prompt-count","copy-status","previous-page","next-page"]).nodes;
assert.equal(library["prompt-results"].children.length,12);
assert(library["prompt-count"].textContent.startsWith("80 von 80"));
library["next-page"].listeners.click();assert(library["prompt-count"].textContent.includes("Seite 2"));
library["prompt-search"].value="Python";library["prompt-search"].listeners.input();assert(library["prompt-count"].textContent.startsWith("1 von 80"));
library["prompt-search"].value="zzzzzzz";library["prompt-search"].listeners.input();assert(library["next-page"].disabled&&library["previous-page"].disabled);
library["prompt-search"].value="";library["prompt-category"].value="Lernen";library["prompt-category"].listeners.change();assert(library["prompt-count"].textContent.startsWith("8 von 80"));
const play=environment(["practice-input","practice-feedback","check-prompt","clear-prompt","suggestion-category","suggestion-template","suggestion-count","use-suggestion"],"?vorlage="+templates[0].id);
assert.equal(play.nodes["practice-input"].value,templates[0].prompt);
assert.equal(play.nodes["suggestion-template"].children.length,80);
play.nodes["practice-input"].value="Schreibe eine E-Mail";play.nodes["check-prompt"].listeners.click();
assert(play.nodes["practice-feedback"].children[0].textContent.includes("Nachricht"));
const check1=vm.runInContext('analysePrompt("Schreibe eine E-Mail")',play.context);
const check2=vm.runInContext('analysePrompt("Erkläre Prozentrechnung für Anfänger")',play.context);
assert.notEqual(JSON.stringify(check1.hints),JSON.stringify(check2.hints));
play.nodes["clear-prompt"].listeners.click();assert.equal(play.nodes["practice-input"].value,"");
const quiz=environment(["quiz-form","quiz-result"]).nodes;
quiz["quiz-form"].answers={q1:"b",q2:"a",q3:"b"};
quiz["quiz-form"].listeners.submit({preventDefault(){},currentTarget:quiz["quiz-form"]});
assert.equal(quiz["quiz-result"].children[0].textContent,"3 von 3 Antworten richtig");
quiz["quiz-form"].answers={q1:"a",q2:"b",q3:"a"};
quiz["quiz-form"].listeners.submit({preventDefault(){},currentTarget:quiz["quiz-form"]});
assert.equal(quiz["quiz-result"].children[0].textContent,"0 von 3 Antworten richtig");
quiz["quiz-form"].listeners.reset();assert(quiz["quiz-result"].hidden);
// The introductory quiz uses shared logic and complete translations in both languages.
for(const lang of ['de','en']){
 const exercise=environment(['quiz-form','quiz-result'],'',lang);
 const form=exercise.nodes['quiz-form'],result=exercise.nodes['quiz-result'];
 const submit=()=>form.listeners.submit({preventDefault(){},currentTarget:form});
 form.answers={q1:'b'};submit();
 assert(result.textContent.includes(lang==='en'?'all three questions':'alle drei Fragen'));
 form.answers={q1:'b',q2:'a',q3:'b'};submit();
 assert.equal(result.children[0].textContent,lang==='en'?'3 of 3 answers correct':'3 von 3 Antworten richtig');
 assert(result.children[1].children[0].textContent.includes(lang==='en'?'Correct. Check important facts':'Richtig. Wichtige Fakten prüfen'));
 form.listeners.change();assert(result.hidden);
 form.answers={q1:'a',q2:'b',q3:'a'};submit();
 assert(result.children[0].textContent.startsWith('0 '));
 assert(result.children[1].children[0].textContent.includes(lang==='en'?'Review this answer':'Noch einmal ansehen'));
 form.listeners.reset();assert(result.hidden);
 const html=read('uebungen'+(lang==='en'?'-en':'')+'.html');
 assert(html.includes('href="uebungen.html" lang="de"'));
 assert(html.includes('href="uebungen-en.html" lang="en"'));
 if(lang==='en'){
  assert(html.includes('spielwiese-en.html?vorlage=vorlage-007'));
  assert.equal((html.match(/<a lang="de"[^>]*#uebung-/g)||[]).length,0);
  assert.equal((html.match(/href="(?:einstieg|ki-[a-z]+)-en.html#uebung-/g)||[]).length,10);
  assert(html.indexOf('src="assets/playground-i18n.js"')<html.indexOf('src="assets/app.js"'));
 }
}
console.log('Passed: bilingual exercise quiz, incomplete answers, scoring, explanations, invalidation, reset and language links.');
const client=read("assets/ai-client.js");
function aiEnvironment(endpoint){
const ids=["practice-input","ask-ai","cancel-ai","ai-answer","ai-status","ai-transfer","clear-prompt"];
const nodes=Object.fromEntries(ids.map(id=>[id,new Element()]));
const context={window:{KI_START_AI:{endpoint}},document:{getElementById:id=>nodes[id]},location:{href:"https://example.test/spielwiese.html"},URL,AbortController,setTimeout,clearTimeout,fetch:async()=>{throw Error("unexpected network");}};
vm.createContext(context);vm.runInContext(client,context);return {nodes,context};
}
assert(aiEnvironment(null).nodes["ask-ai"].disabled);
assert(aiEnvironment("http://insecure.test/ai").nodes["ask-ai"].disabled);
const ai=aiEnvironment("https://api.example.test/ai.php");
await ai.nodes["ask-ai"].listeners.click();assert(ai.nodes["ai-status"].textContent.includes("zuerst"));
ai.nodes["practice-input"].value="Erkläre mir KI";
await ai.nodes["ask-ai"].listeners.click();assert(ai.nodes["ai-status"].textContent.includes("Bestätige"));
ai.nodes["ai-transfer"].checked=true;
let sent;
ai.context.fetch=async(url,options)=>{sent=JSON.parse(options.body);return {ok:true,headers:{get:()=>"application/json"},json:async()=>({answer:"<script>Kein HTML ausführen</script>",incomplete:false})};};
await ai.nodes["ask-ai"].listeners.click();
assert.equal(sent.prompt,"Erkläre mir KI");
assert.equal(ai.nodes["ai-answer"].textContent,"<script>Kein HTML ausführen</script>");
ai.context.fetch=async()=>({ok:false,status:429,headers:{get:()=>"application/json"},json:async()=>({})});
await ai.nodes["ask-ai"].listeners.click();assert(ai.nodes["ai-status"].textContent.includes("Anfragelimit"));
ai.nodes["clear-prompt"].listeners.click();assert(!ai.nodes["ai-transfer"].checked);
console.log("Passed: local links, 80 templates, search, pagination, selection, tailored feedback, quiz, AI configuration, consent, rendering and error handling.");

const learningPages=["einstieg.html","ki-grundlagen.html","ki-tools.html","ki-alltag.html","ki-chancen.html"];
for(const page of learningPages){
assert(read("plattform.html").includes('href="'+page+'"'),"Platform link missing: "+page);
assert(read("lernpfad.html").includes('href="'+page+'"'),"Learning overview link missing: "+page);
assert.equal((read(page).match(/<h1>/g)||[]).length,1,"Single page heading: "+page);
assert(read(page).includes('href="lernpfad.html"'),"Return path missing: "+page);
}
assert(read("index.html").includes('href="login.html"'),"Public homepage links to login");
assert.equal((read("plattform.html").match(/<section\b/g)||[]).length,1,"Platform remains a compact overview");
assert(!read("index.html").includes("<details"),"Lessons belong on their own pages");
assert(!read("lernpfad.html").includes("<details"),"Learning overview has no full lessons");
assert.equal((read("einstieg.html").match(/class="course-lesson"/g)||[]).length,6,"Intro provides six teaching chapters");
console.log("Passed: five dedicated learning pages, overview links and compact home.");

for(const page of learningPages){
const html=read(page);
assert.equal((html.match(/class="course-lesson"/g)||[]).length,6,"Six learning chapters: "+page);
assert.equal((html.match(/class="course-exercise"/g)||[]).length,5,"Five exercises: "+page);
assert.equal((html.match(/class="course-solution"/g)||[]).length,5,"Solutions for every exercise: "+page);
assert(html.includes('id="lernziele"'),"Learning objectives: "+page);
assert(html.includes('id="praxis"'),"Practice section: "+page);
assert(html.includes("Dein Prüfkriterium"),"Actionable self-check: "+page);
}
new vm.Script(read("assets/lesson-reader.js"));
const lessonContext={window:{},document:{getElementById:()=>null},location:{search:""},URLSearchParams};
vm.createContext(lessonContext);vm.runInContext(read("assets/lesson-prompts.js"),lessonContext);
const lessonPrompts=lessonContext.window.KI_START_LESSON_PROMPTS;
assert.equal(Object.keys(lessonPrompts).length,25);
const lessonNodes={"practice-input":new Element(),"practice-feedback":new Element()};
lessonContext.document.getElementById=id=>lessonNodes[id]??null;
for(const page of learningPages){
for(const match of read(page).matchAll(/spielwiese\.html\?lektion=([^"]+)/g)){
assert(Object.hasOwn(lessonPrompts,match[1]),"Existing exercise prompt: "+match[1]);
}
}
const firstLesson=Object.keys(lessonPrompts)[0];
lessonContext.location.search="?lektion="+firstLesson;
vm.runInContext(read("assets/lesson-prompts.js"),lessonContext);
assert.equal(lessonNodes["practice-input"].value,lessonPrompts[firstLesson].prompt);
for(const page of learningPages){
const id=page.replace(".html","")+"-4";
assert(read("uebungen.html").includes('href="'+page+'#uebung-4"'),"New exercise discoverable: "+page);
assert(read("uebungen.html").includes('href="'+page+'#kapitel-5"'),"New lesson discoverable: "+page);
lessonContext.location.search="?lektion="+id;
vm.runInContext(read("assets/lesson-prompts.js"),lessonContext);
assert.equal(lessonNodes["practice-input"].value,lessonPrompts[id].prompt,"New prompt transfer: "+id);
assert(read(page).includes(lessonPrompts[id].prompt),"Displayed task matches transferred prompt: "+id);
}
lessonContext.location.search="?lektion=__proto__";
vm.runInContext(read("assets/lesson-prompts.js"),lessonContext);
assert(lessonNodes["practice-feedback"].textContent.includes("nicht gefunden"));
const anchorTarget={tagName:"DETAILS",open:false,parentElement:null};
const anchorContext={window:{addEventListener(){}},location:{hash:"#kapitel-2"},document:{getElementById:id=>id==="kapitel-2"?anchorTarget:null}};
vm.runInNewContext(read("assets/lesson-reader.js"),anchorContext);
assert(anchorTarget.open,"Linked lesson is expanded");
console.log("Passed: 30 learning chapters, 25 exercises and solutions, exercise transfer and deep links.");

for(const page of learningPages){
const html=read(page);
const images=[...html.matchAll(/<img\b[^>]*>/g)].filter(([tag])=>!tag.includes('class="calvyn-logo"'));
assert.equal(images.length,1,"One focused theme image per learning area: "+page);
for(const [tag] of images){
assert(/alt="[^"]+"/.test(tag),"Meaningful image alternative text: "+page);
assert(/width="\d+"/.test(tag)&&/height="\d+"/.test(tag),"Image layout dimensions: "+page);
assert(tag.includes('loading="lazy"'),"Lazy-loaded course image: "+page);
const path=tag.match(/src="([^"]+)"/)[1],bytes=readFileSync(path);
assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a","Valid PNG: "+path);
assert(bytes.length<3*1024*1024,"Course image under 3 MiB: "+path);
}
assert.equal((html.match(/class="course-diagram"/g)||[]).length,1,"One explanatory graphic: "+page);
assert(html.includes('aria-labelledby="erklaergrafik-titel"'),"Graphic accessible caption: "+page);
}
assert(read("ki-alltag.html").includes("30 + 15 + 10 + 5 = 60 Minuten"),"Planning graphic has correct total");
assert(read("ki-grundlagen.html").includes("Training · das Modell wird angepasst"),"Training is shown separately");
assert(read("ki-grundlagen.html").includes("Anwendung · ein Auftrag wird bearbeitet"),"Application is shown separately");
console.log("Passed: five local theme images, dimensions, alternatives and readable explanatory graphics.");

assert(read("login.html").includes("<!--AUTH_FORM-->")&&read("login.html").includes("<fieldset disabled>"),"Static preview never accepts credentials");
assert(read("index.html").includes("<!--ACCESS_STATUS-->"),"Static preview access status is explicit");



await import("./playground-language-check.mjs");

for(const suffix of ["", "-en"]){
 const home=read("index"+suffix+".html"),register=read("registrieren"+suffix+".html"),login=read("login"+suffix+".html");
 assert(home.includes('href="registrieren'+suffix+'.html"'));
 assert(register.includes('href="login'+suffix+'.html"'));
 assert(login.includes('href="registrieren'+suffix+'.html"'));
 assert(register.includes('<!--REGISTER_FORM-->')&&register.includes('<fieldset disabled>'));
 assert(!register.includes('action="/register"'));
}
console.log("Passed: bilingual registration links and disabled static account previews.");
