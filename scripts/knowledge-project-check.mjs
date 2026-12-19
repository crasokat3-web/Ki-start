import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = file => readFileSync(file, "utf8");
const dataContext = { window: {} };
vm.runInNewContext(read("assets/knowledge-data.js"), dataContext);
const tests = dataContext.window.KI_START_KNOWLEDGE_TESTS;
assert.equal(tests.length, 5);
assert.equal(new Set(tests.map(test => test.id)).size, 5);
const escape = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const html = read("wissenstests.html");
const enContext = { window: {} };
vm.runInNewContext(read("assets/knowledge-data-en.js"), enContext);
const enTests = enContext.window.KI_START_KNOWLEDGE_TESTS;
assert.equal(enTests.length, tests.length);
const enHtml = read("wissenstests-en.html");
for(const [i,test] of tests.entries()){
  const translated=enTests[i];
  assert.equal(translated.id,test.id);
  assert.notEqual(translated.title,test.title);
  assert(enHtml.includes(escape(translated.title)));
  assert.equal(translated.questions.length,test.questions.length);
  for(const [j,question] of test.questions.entries()){
    const en=translated.questions[j];
    assert.equal(en.answer,question.answer);
    assert.equal(en.chapter,question.chapter.replace(/^einstieg\.html/,"einstieg-en.html"));
    assert.equal(en.options.length,question.options.length);
    for(const text of [en.text,en.explanation,...en.options])assert(enHtml.includes(escape(text)));
    assert.notEqual(en.text,question.text);
  }
}
assert(enHtml.includes('src="assets/knowledge-data-en.js"'));
assert(read("lernpfad-en.html").includes('href="wissenstests-en.html"'));

class Element {
  constructor() { this.hidden = true; this.checked = false; this.value = ""; this.children = []; this.events = {}; this._text = ""; this.queries = {}; this.dataset = {}; }
  set textContent(value) { this._text = value; this.children = []; }
  get textContent() { return this._text; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; this._text = ""; }
  addEventListener(type, handler) { (this.events[type] ||= []).push(handler); }
  fire(type) { return Promise.all((this.events[type] || []).map(handler => handler())); }
  focus() { this.focused = true; }
  select() { this.selected = true; }
  querySelector(selector) { return this.queries[selector]; }
  querySelectorAll(selector) { return this.queries[selector] || []; }
}
const sections = tests.map(test => {
  const section = new Element(); section.dataset.knowledgeTest = test.id;
  section.queries["[data-question]"] = test.questions.map((question, index) => {
    assert.equal(question.options.length, 3); assert(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 3);
    assert(html.includes(escape(question.text))); assert(html.includes(escape(question.explanation)));
    const [page, anchor] = question.chapter.split("#"); assert(read(page).includes('id="' + anchor + '"'));
    for (let choice = 0; choice < 3; choice++) assert(html.includes('name="' + test.id + '-q' + (index + 1) + '" value="' + choice + '"'));
    const field = new Element(); field.options = question.options.map((_, value) => { const input = new Element(); input.value = String(value); return input; });
    field.querySelector = selector => selector === "input:checked" ? field.options.find(input => input.checked) : field.options[0];
    return field;
  });
  assert.equal(test.questions.length, 3);
  for (const selector of ["[data-result]", ".knowledge-controls", "[data-evaluate]", "[data-reset]"]) section.queries[selector] = new Element();
  section.queries['input[type="radio"]'] = section.queries["[data-question]"].flatMap(field => field.options);
  return section;
});
vm.runInNewContext(read("assets/knowledge-tests.js"), { window: { KI_START_KNOWLEDGE_TESTS: tests }, document: { querySelectorAll: () => sections, createElement: () => new Element() } });
for (const [index, section] of sections.entries()) {
  const result = section.querySelector("[data-result]"), fields = section.querySelectorAll("[data-question]");
  await section.querySelector("[data-evaluate]").fire("click"); assert(result.textContent.includes("noch offen")); assert(fields[0].options[0].focused);
  fields.forEach((field, question) => { field.options[tests[index].questions[question].answer].checked = true; });
  await section.querySelector("[data-evaluate]").fire("click"); assert.equal(result.children[0].textContent, "3 von 3 Antworten richtig");
  assert.equal(result.children[1].children.length, 3); assert(result.children[1].children.every(item => item.children[2].href));
  for (const [question, field] of fields.entries()) field.options.forEach((input, choice) => { input.checked = choice === (tests[index].questions[question].answer + 1) % 3; });
  await section.fire("change"); assert(result.hidden);
  await section.querySelector("[data-evaluate]").fire("click"); assert.equal(result.children[0].textContent, "0 von 3 Antworten richtig");
  await section.querySelector("[data-reset]").fire("click"); assert(result.hidden); assert(section.querySelectorAll('input[type="radio"]').every(input => !input.checked));
}
for (const english of [false, true]) {
const fieldIds = ["goal", "questions", "draft", "checks", "revision", "reflection"].map(id => "project-" + id);
const nodeIds = [...fieldIds, "project-tools", "project-progress", "project-summary", "project-summary-box", "project-copy-status", "project-clear-status", "project-build-summary", "project-copy", "project-download", "project-clear"];
const nodes = Object.fromEntries(nodeIds.map(id => [id, new Element()]));
const criteria = Array.from({ length: 6 }, (_, index) => { const input = new Element(); input.parentElement = { textContent: "Kriterium " + index }; return input; });
const projectContext = { document: { documentElement: {lang: english ? "en" : "de"}, getElementById: id => nodes[id], querySelectorAll: () => criteria }, navigator: { clipboard: { writeText: async value => { projectContext.copied = value; } } } };
const downloads = [], revoked = [];
projectContext.Blob = Blob;
projectContext.URL = { createObjectURL(blob) { downloads.push(blob); return "blob:project"; }, revokeObjectURL(url) { revoked.push(url); } };
projectContext.setTimeout = callback => callback();
projectContext.document.createElement = () => ({ click() { projectContext.downloadClicked = true; }, remove() {} });
projectContext.document.body = { append(link) { projectContext.downloadLink = link; } };
vm.runInNewContext(read("assets/project-workbench.js"), projectContext);
await nodes["project-download"].fire("click"); assert.equal(downloads.length, 0);
assert(!nodes["project-tools"].hidden);
criteria.forEach(input => { input.checked = true; }); await criteria[0].fire("change"); assert(!nodes["project-progress"].textContent.includes(english ? "worksheet is complete" : "vollständig ausgefüllt"));
await nodes["project-build-summary"].fire("click"); assert(nodes["project-summary"].value.includes(english ? "[undecided]" : "[offen]"));
for (const id of fieldIds) { assert(read("abschlussprojekt.html").includes('id="' + id + '"')); nodes[id].value = "Beispiel für " + id; await nodes[id].fire("input"); }
criteria.forEach(input => { input.checked = true; }); await criteria[0].fire("change"); assert(nodes["project-progress"].textContent.includes(english ? "not an independent assessment" : "keine unabhängige Bewertung"));
await nodes["project-build-summary"].fire("click"); await nodes["project-copy"].fire("click"); assert.equal(projectContext.copied, nodes["project-summary"].value);
delete projectContext.navigator.clipboard;
await nodes["project-copy"].fire("click"); assert(nodes["project-summary"].selected); assert(nodes["project-copy-status"].textContent.includes(english ? "manually" : "manuell"));
nodes["project-draft"].value = "<script>Nur Text</script>"; await nodes["project-draft"].fire("input"); assert(nodes["project-summary-box"].hidden); assert(criteria.every(input => !input.checked));
await nodes["project-build-summary"].fire("click"); assert(nodes["project-summary"].value.includes("<script>Nur Text</script>"));
await nodes["project-download"].fire("click");
assert(projectContext.downloadClicked);
assert.equal(projectContext.downloadLink.download, english ? "ki-start-final-project-en.txt" : "ki-start-abschlussprojekt.txt");
assert.equal(await downloads[0].text(), nodes["project-summary"].value);
assert.equal(downloads[0].type, "text/plain;charset=utf-8");
assert.deepEqual(revoked, ["blob:project"]);
projectContext.URL.createObjectURL = () => { throw new Error("Unavailable"); };
await nodes["project-download"].fire("click"); assert(nodes["project-copy-status"].textContent.includes(english ? "not available" : "nicht verfügbar"));
await nodes["project-clear"].fire("click"); assert(fieldIds.every(id => nodes[id].value === "")); assert(nodes["project-summary-box"].hidden);
}
function prompt(search) {
  const nodes = { "practice-input": new Element(), "practice-feedback": new Element() };
  vm.runInNewContext(read("assets/project-prompt.js"), { window: {}, URLSearchParams, location: { search }, document: { getElementById: id => nodes[id] } });
  return nodes;
}
assert(prompt("?projekt=vereins-infotag")["practice-input"].value.includes("50 Euro"));
const englishPrompt=prompt("?projekt=vereins-infotag&sprache=en");
assert(englishPrompt["practice-input"].value.includes("Budget: 50 euros"));
assert(englishPrompt["practice-input"].value.includes("Respond in English"));
assert(englishPrompt["practice-feedback"].textContent.includes("German"));
for (const search of ["?projekt=__proto__", "?projekt=unbekannt", "?projekt=vereins-infotag&lektion=einstieg-1", "?projekt=vereins-infotag&vorlage=vorlage-007"]) assert.equal(prompt(search)["practice-input"].value, "");
for (const script of ["assets/knowledge-tests.js", "assets/project-workbench.js", "assets/project-prompt.js"]) assert(!/fetch\(|localStorage|sessionStorage|innerHTML/.test(read(script)));
for (const page of ["lernpfad.html", "uebungen.html", "plattform.html"]) for (const target of ["wissenstests.html", "abschlussprojekt.html"]) assert(read(page).includes('href="' + target + '"'));
assert(read("abschlussprojekt.html").includes("12 + 18 + 9 = 39")); assert(read("abschlussprojekt.html").includes("50 − 39 = 11"));
console.log("Passed: 5 tests / 15 questions, explanations and chapters, complete/incomplete/wrong answers, reset; project worksheet, partial summaries, self-check invalidation, clipboard fallback, clear and safe project prompt transfer.");
